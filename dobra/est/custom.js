// ESTILO PARAMÉTRICO — a estética que se monta no app: fontes, moldura, ornamento, tratamento da imagem, máscara, faixa de título.
// Usa ed.estilo (páginas) e ed.estilo_poster (pôster, se existir). Qualquer combinação de parâmetros produz um zine completo, com os 13 QRs.
import { pagina, T, P, larg, altP, capH, descH, quebra, ret, lin, circ, rrect, gravura, qr, credito, PAG, AC, caminhoMM } from '../motor/base.js';
import { ajusta, estrela } from './comum.js';
import { blocoCartaz } from '../motor/cartaz.js';
import { prancha } from './prancha.js';
import { linhasV, textoV, REF, fonteRef, qrsJogos } from '../dados/conteudo.js';
import { NOTAS } from '../dados/notas.js';
import { FAIXAS, COLETIVO, LUGAR, PIX, SEM_PRESSAO, POSTER, CANAIS, T1, T2, ANO_R } from '../dados/fixos.js';

export const PADRAO = { titulo: 'Anton', texto: 'Archivo Narrow', mono: 'IBM Plex Mono', moldura: 'simples', ornamento: 'nenhum', tratamento: 'pontos', lpi: 50, pix: 0.55, ganho: 0.88, mascara: 'ret', alinha: 'esq', faixa: 'cheia', espessura: 0.4, caixa: 1, escala: 1 };
export const OPCOES = {
  titulo: ['Anton', 'Alfa Slab One', 'Big Shoulders Display', 'Cinzel Decorative', 'IM Fell English', 'Silkscreen', 'Old Standard TT', 'Special Elite', 'Share Tech Mono'],
  texto: ['Archivo Narrow', 'IBM Plex Mono', 'Old Standard TT', 'IM Fell English', 'Special Elite', 'Share Tech Mono'],
  mono: ['IBM Plex Mono', 'Share Tech Mono', 'Special Elite', 'Silkscreen'],
  moldura: ['nenhuma', 'simples', 'dupla', 'arredondada', 'tracejada'],
  ornamento: ['nenhum', 'estrelas', 'passos', 'pontos', 'linhas', 'cantos'],
  tratamento: ['pontos', 'linhas', 'bayer', 'grao', 'xerox', 'limiar'],
  mascara: ['ret', 'arco', 'circ', 'rr', 'octo', 'losango'],
  alinha: ['esq', 'centro'], faixa: ['cheia', 'linha', 'nenhuma'],
};
const PESO_T = { 'Big Shoulders Display': 900, 'Cinzel Decorative': 700, 'Old Standard TT': 700, Silkscreen: 700 }, PESO_X = { 'Archivo Narrow': 600 };
const W = PAG.W, H = PAG.H, M = 8.4, CW = W - 2 * M, CX = W / 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- caixa alta ou caixa mista ------------------------------------------------------------------------------
// Os textos do banco já vêm com a caixa certa; só o que está TODO em maiúsculas (frases fixas do pôster, nomes de faixa) precisa de cuidado.
const ACRO = new Set(['NAC', 'UTM', 'BPM', 'EP', 'QR', 'PIX', 'MC']), PEQ = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'o', 'a', 'as', 'os', 'que', 'em', 'na', 'no', 'nas', 'nos', 'um', 'uma', 'por', 'para', 'com', 'ou']);
const PROPRIOS = new Map([['áfrica', 'África'], ['brasil', 'Brasil'], ['muntu', 'Muntu'], ['janeiro', 'Janeiro'], ['hell', 'Hell']]);
export function caso(S, s, { titulo = false } = {}) {
  if (S.caixa) return s.toUpperCase();
  if (s !== s.toUpperCase()) return s;                      // já está em caixa mista no banco
  let primeira = true;
  return s.toLowerCase().replace(/[\p{L}\p{M}]+/gu, (w) => {
    const up = w.toUpperCase(); let r = w;
    if (ACRO.has(up) || (up.length > 2 && /^[IVXLCDM]+$/.test(up))) r = up;
    else if (PROPRIOS.has(w)) r = PROPRIOS.get(w);
    else if (primeira || (titulo && !PEQ.has(w))) r = w.charAt(0).toUpperCase() + w.slice(1);
    primeira = false; return r;
  });
}

// ---------- utilitários de estilo ----------------------------------------------------------------------------------
const FT = (S) => ({ f: S.titulo, w: PESO_T[S.titulo] || 400 });
const FX = (S, t, o = {}) => ({ f: S.texto, w: PESO_X[S.texto] || 400, t: t * S.escala, ent: 1.26, ...o });
const FM = (S, t, o = {}) => ({ f: S.mono, t, ...o });
const centro = (S) => S.alinha === 'centro';
function tit(c, S, s, x, y, w, tmax, o = {}) {                // título ajustado à largura; devolve linha de base
  const oo = { ...FT(S), ...o }, str = o.cru ? s : caso(S, s, { titulo: true }), t = Math.min(tmax, 10 * w / larg(c, str, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
  T(c, str, centro(S) ? x + w / 2 : x, y + cap, { ...oo, t, a: centro(S) ? 'c' : 'l' }); return { t, cap, yb: y + cap, desc: descH(c, str, { ...oo, t }) };
}
function moldura(c, S, m = 5.6) {
  const e = S.espessura, r = S.moldura;
  if (r !== 'nenhuma') {
    if (r === 'tracejada') { const d = [1.6, 1.0]; lin(c, m, m, W - m, m, e, d); lin(c, W - m, m, W - m, H - m, e, d); lin(c, W - m, H - m, m, H - m, e, d); lin(c, m, H - m, m, m, e, d); }
    else {
      rrect(c, m, m, W - 2 * m, H - 2 * m, r === 'arredondada' ? 3.2 : 0.4, { s: '#000', lw: e * 1.4 });
      if (r === 'dupla') rrect(c, m + 1.3, m + 1.3, W - 2 * m - 2.6, H - 2 * m - 2.6, r === 'arredondada' ? 2 : 0.2, { s: '#000', lw: e * 0.5 });
    }
  }
  if (S.ornamento === 'cantos') { const k = m + 1.9, l = 5.2; [[k, k, 1, 1], [W - k, k, -1, 1], [k, H - k, 1, -1], [W - k, H - k, -1, -1]].forEach(([x, y, dx, dy]) => { lin(c, x, y, x + dx * l, y, e * 2.2); lin(c, x, y, x, y + dy * l, e * 2.2); }); }
}
function passos(c, S, x, y, w, h, lit) { const g = 0.5, gg = 1.2, cw = (w - 12 * g - 3 * gg) / 16; let xx = x; for (let i = 0; i < 16; i++) { if (lit[i]) ret(c, xx, y, cw, h, { f: '#000' }); ret(c, xx, y, cw, h, { s: '#000', lw: S.espessura * 0.5 }); xx += cw + (i % 4 === 3 ? gg : g); } }
const BUMBO = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];

// cabeçalho: faixa preta | linha | nenhum. Devolve o y onde o conteúdo começa.
function cab(pg, S, n, titulo) {
  const c = pg.ctx; moldura(c, S); let y = 9.6, t;
  const str = caso(S, titulo, { titulo: true }), oo = FT(S);
  if (S.faixa === 'cheia') {
    ret(c, M, y, CW, 9.4, { f: '#000' }); const wt = CW - 12; t = Math.min(5.6, 10 * wt / larg(c, str, { ...oo, t: 10 })); const cap = capH(c, { ...oo, t });
    T(c, str, centro(S) ? CX : M + 2.4, y + 4.7 + cap / 2, { ...oo, t, a: centro(S) ? 'c' : 'l', c: '#fff' }); T(c, String(n), W - M - 2.0, y + 6.0, { ...FM(S, 2.6), a: 'r', c: '#fff' }); y += 9.4 + 3.2;
  } else {
    const r = tit(c, S, titulo, M, y, CW - 8, 6.4); T(c, String(n), W - M, r.yb, { ...FM(S, 2.8), a: 'r' });
    const yr = r.yb + Math.max(1.8, r.desc + 0.9); if (S.faixa === 'linha') lin(c, M, yr, W - M, yr, S.espessura * 1.5); y = yr + 3.4;
  }
  if (S.ornamento === 'passos') { passos(c, S, M, y - 1.0, CW, 2.6, BUMBO); y += 4.2; }
  else if (S.ornamento === 'pontos') { for (let x = M; x <= W - M; x += 1.3) circ(c, x, y - 1.2, 0.18, { f: '#000' }); y += 1.8; }
  else if (S.ornamento === 'linhas') { lin(c, M, y - 1.4, W - M, y - 1.4, S.espessura * 0.9); lin(c, M, y - 0.5, W - M, y - 0.5, S.espessura * 0.3); y += 1.6; }
  else if (S.ornamento === 'estrelas') { for (let i = 0; i < 5; i++) estrela(c, CX + (i - 2) * 6.2, y - 0.6, 1.1, 0.42, 4); y += 2.6; }
  return y;
}
// gravura com tratamento automático: gravuras escuras ganham menos tinta, para não virar um bloco preto
function plate(pg, S, id, x, y, w, h, o = {}) {
  const c = pg.ctx, m = AC.get(id) || { tinta: 0.5, media: 0.5 }, k = clamp(1 - (m.tinta - 0.5) * 0.9, 0.72, 1), t = S.tratamento;
  const op = { trat: t, lpi: S.lpi, pix: S.pix, ganho: S.ganho * k * (t === 'bayer' ? 0.85 : 1), nivel: clamp(1 - m.media + 0.06, 0.42, 0.74), suave: 0.14, ...o };
  if (S.mascara !== 'ret') op.mask = S.mascara; if (S.mascara === 'rr' || S.mascara === 'octo') op.raio = 3;
  gravura(pg, id, x, y, w, h, op);
  if (S.mascara === 'ret') rrect(c, x, y, w, h, 0, { s: '#000', lw: S.espessura * 1.2 }); else { caminhoMM(c, S.mascara, x, y, w, h, op); c.lineWidth = S.espessura * 1.2; c.strokeStyle = '#000'; c.stroke(); }
}
const baseInf = (S) => (S.moldura === 'dupla' ? 96.9 : 98.0);          // a moldura dupla tem um filete interno em 98,1 mm
function rodape(pg, S, id, dy = 0, t = 1.5) { P(pg.ctx, credito(id), M, baseInf(S) + dy, CW, { ...FM(S, t), a: 'c', ent: 1.2 }); }
const marc = (c, x, y) => ret(c, x, y, 2.4, 2.4, { f: '#000' });
function versos(c, S, ids, x, y, w, ybot, t0 = 3.2) {
  let t = t0, lst = ids.slice(); const wt = w - 4.4, alt = (tt) => lst.reduce((u, id) => u + altP(c, textoV(id), wt, FX(S, tt)) + 1.4, 0);
  for (;;) { while (t > 2.2 && y + alt(t) > ybot) t -= 0.1; if (y + alt(t) <= ybot || lst.length <= 2) break; lst.pop(); t = t0; }
  let yy = y; lst.forEach((id) => { marc(c, x, yy - 0.1); yy = P(c, textoV(id), x + 4.4, yy + 2.1, wt, FX(S, t)) + 1.0; }); return yy;
}

// ---------- páginas ------------------------------------------------------------------------------------------------
function capa(ed, pg, S) {
  const c = pg.ctx, g = ed.g; moldura(c, S);
  T(c, caso(S, COLETIVO) + ' · ' + ANO_R, centro(S) ? CX : M, 13.6, { ...FM(S, 1.9), a: centro(S) ? 'c' : 'l', sp: 0.12 });
  const a = tit(c, S, T1, M, 17.6, CW, 15), b = tit(c, S, T2, M, a.yb + Math.max(2.2, a.desc + 1.4), CW, 15), y = b.yb + Math.max(4.4, b.desc + 2.4), h = 90.0 - y;
  plate(pg, S, g.capa, M, y, CW, h);
  T(c, caso(S, LUGAR), centro(S) ? CX : M, baseInf(S) - 4.0, { ...FM(S, 1.7), a: centro(S) ? 'c' : 'l' }); rodape(pg, S, g.capa, -0.4, 1.4);
}
function p2(ed, pg, S) {
  const c = pg.ctx, g = ed.g, y0 = cab(pg, S, 2, 'Versos'), h = 26;
  plate(pg, S, g.p2, M, y0, CW, h);
  prancha(ed, pg, { fonts: { corpo: S.texto, corpoW: PESO_X[S.texto] || 400, mono: S.mono, sel: S.mono, selW: 700, entre: 1.24 },
    num: (c_, x, y, n) => { ret(c_, x, y, 2.1, 2.1, { s: '#000', lw: Math.max(0.15, S.espessura * 0.5) }); T(c_, String(n), x + 1.05, y + 1.05 + capH(c_, { f: S.mono, t: 1.4 }) / 2, { f: S.mono, t: 1.4, a: 'c' }); } },
    { x: M, y: y0 + h + 3.0, w: CW, h: 93.6 - (y0 + h + 3.0) }, { manchete: false });
  rodape(pg, S, g.p2, -0.4);
}
function p3(ed, pg, S) {
  const c = pg.ctx, g = ed.g, nt = NOTAS[ed.nota], y0 = cab(pg, S, 3, 'Nota'), h = 20;
  plate(pg, S, g.p3, M, y0, CW, h); const r = tit(c, S, nt.titulo, M, y0 + h + 3.4, CW, 5.6);
  const fonte = 'Fonte: ' + nt.fonte, hf = altP(c, fonte, CW, FM(S, 1.5, { ent: 1.2 })), yf = 95.4 - hf, y1 = r.yb + 3.2;
  const t = ajusta(c, nt.texto, CW, yf - 1.2 - y1, FX(S, 2.9), 2.1); P(c, nt.texto, M, y1 + 1.4, CW, FX(S, t / S.escala)); P(c, fonte, M, yf, CW, FM(S, 1.5, { ent: 1.2 })); rodape(pg, S, g.p3, -0.2, 1.4);
}
function p4(ed, pg, S) {
  const c = pg.ctx, g = ed.g, y0 = cab(pg, S, 4, 'Refrão'); let y = y0;
  linhasV(ed.p4.destaque).forEach((l) => { const r = tit(c, S, l, M, y, CW, 11, { cru: true }); y = r.yb + Math.max(1.8, r.desc + 1.2); });
  const h = 22; plate(pg, S, g.p4, M, y + 1.6, CW, h); versos(c, S, ed.p4.v, M, y + h + 6.4, CW, 93.8); rodape(pg, S, g.p4, -0.4);
}
function p5(ed, pg, S) {
  const c = pg.ctx, g = ed.g, y0 = cab(pg, S, 5, 'Busque as referências'), ws = 18; plate(pg, S, g.p5, W - M - ws, y0, ws, ws);
  const qs = ed.p5.cit, of = (tt) => FX(S, tt), tq = 2.8, hq = (a) => altP(c, '“' + REF(a).q + '”', CW - 4.4, of(tq)) + 6.6, nomes = (k) => [...qs.slice(k), ...ed.p5.cred].join(' · ');
  const yq = y0 + ws + 3.6, alt = (k) => qs.slice(0, k).reduce((u, a) => u + hq(a), 0) + (nomes(k) ? altP(c, 'Também: ' + nomes(k), CW, FM(S, 1.5, { ent: 1.2 })) + 1.6 : 0);
  let k = qs.length; while (k > 1 && yq + alt(k) > 94.4) k--;
  P(c, caso(S, 'Cada voz, uma fonte:'), M, y0 + 3.4, CW - ws - 3, { ...FM(S, 2.0), ent: 1.3 });
  let y = yq; qs.slice(0, k).forEach((a) => { const r = REF(a); marc(c, M, y - 0.1); y = P(c, '“' + r.q + '”', M + 4.4, y + 2.1, CW - 4.4, of(tq)); T(c, a, M + 4.4, y + 0.7, { ...FM(S, 1.6, { w: 700 }) }); T(c, fonteRef(r), M + 4.4, y + 3.2, FM(S, 1.4)); y += 6.0; });
  if (nomes(k)) P(c, 'Também: ' + nomes(k), M, y + 0.4, CW, FM(S, 1.5, { ent: 1.2 })); rodape(pg, S, g.p5, 0, 1.4);
}
function p6(ed, pg, S) {
  const c = pg.ctx, g = ed.g, y0 = cab(pg, S, 6, 'Faixas'), ws = 12; plate(pg, S, g.p6, W - M - ws, y0, ws, ws);
  const pf = 5.6 * Math.min(1, 6 / FAIXAS.length); FAIXAS.forEach((f, i) => { const yy = y0 + ws + 3.2 + i * pf, nome = caso(S, f.t); marc(c, M, yy - 0.2); T(c, nome, M + 4.4, yy + 2.0, { ...FT(S), t: Math.min(3.4 * pf / 5.6, 10 * 36 / larg(c, nome, { ...FT(S), t: 10 })) }); { const inf = f.bpm ? f.bpm + ' bpm' : f.tipo !== 'instrumental' ? (f.info || '') : 'instrumental', oi = FM(S, 1.8); T(c, inf, W - M, yy + 2.0, { ...oi, t: Math.min(oi.t, oi.t * 19 / Math.max(1, larg(c, inf, oi))), a: 'r' }); } lin(c, M, yy + 4.2, W - M, yy + 4.2, S.espessura * 0.3, [0.5, 0.9]); });
  const yq = y0 + ws + 3.2 + 6 * 5.6 + 1.0, q = 15.4, gq = (CW - 3 * q) / 2;
  CANAIS.forEach((cn, i) => { const x = M + i * (q + gq); qr(pg, cn.url, x, yq, q, { qz: 1.3 }); T(c, cn.verbo + ' · ' + cn.nome, x + q / 2, yq + q + 3.5, { ...FM(S, 1.5), a: 'c' }); }); rodape(pg, S, g.p6, 0.4, 1.35);
}
function p7(ed, pg, S) {
  const c = pg.ctx, y0 = cab(pg, S, 7, 'Os oito jogos'), qs = qrsJogos(ed.versao), q = 16.2, gx = (CW - 3 * q) / 2, dy = 22.1, ya = Math.min(y0 + 1.0, 33);
  const rot = qs.map((j, i) => (i < 8 ? j.nome : 'Entrada')), tl = Math.min(2.0, ...rot.map((s) => 10 * (q - 2.0) / larg(c, s, { ...FX(S, 10), t: 10 })));
  qs.forEach((j, i) => { const x = M + (i % 3) * (q + gx), y = ya + Math.floor(i / 3) * dy; qr(pg, j.url, x, y, q, { qz: 1.5 }); T(c, i < 8 ? (i + 1) + ' ' + rot[i] : rot[i], x, y + q + 3.6, { ...FX(S, tl / S.escala) }); });
}
function p8(ed, pg, S) {
  const c = pg.ctx, g = ed.g, p = ed.p8, y0 = cab(pg, S, 8, 'Sem pressão'); T(c, caso(S, PIX.banner), M, y0 + 1.6, FM(S, 1.5, { w: 700 })); T(c, PIX.arroba, W - M, y0 + 1.6, { ...FM(S, 1.7), a: 'r' });
  // FAÇA SEU CARTAZ: miniatura da gravura + QR da FUNDIÇÃO.EXE
  const yk = y0 + 4.0, hk = 24.4, e = S.espessura;
  const quadro = (c_, x_, y_, w_, h_) => { if (S.moldura === 'arredondada') rrect(c_, x_, y_, w_, h_, 2.2, { s: '#000', lw: e * 1.2 }); else if (S.moldura === 'tracejada') { const d = [1.6, 1.0]; lin(c_, x_, y_, x_ + w_, y_, e, d); lin(c_, x_ + w_, y_, x_ + w_, y_ + h_, e, d); lin(c_, x_ + w_, y_ + h_, x_, y_ + h_, e, d); lin(c_, x_, y_ + h_, x_, y_, e, d); } else ret(c_, x_, y_, w_, h_, { s: '#000', lw: e * 1.2 }); };
  blocoCartaz(pg, { tit: { ...FT(S), caps: !!S.caixa, tmax: 5.4 }, corpo: FX(S, 1), mono: S.mono, cap: { f: S.mono, w: 400 }, pad: 1.5, lado: 14.8, qz: 1.2, imgW: 11.5, minTexto: 19, legenda: credito(g.p8), quadro,
    imagem: (x_, y_, w_, h_) => plate(pg, S, g.p8, x_, y_, w_, h_) }, ed, M, yk, CW, hk);
  const yr = yk + hk + 1.8, pit = 6.6;
  [1, 2, 5].forEach((v, i) => { const y = yr + i * pit; T(c, 'R$ ' + v, M, y + 4.8, { ...FT(S), t: Math.min(6.0, 10 * 17 / larg(c, 'R$ ' + v, { ...FT(S), t: 10 })) }); T(c, p.pix[i], W - M, y + 3.4, { ...FX(S, 2.8), a: 'r' }); lin(c, M, y + pit - 0.7, W - M, y + pit - 0.7, S.espessura * 0.3, [0.5, 0.9]); });
  const yc = yr + 3 * pit + 0.3, hc = 15.4, chave = caso(S, 'CHAVE PIX · ' + PIX.tipo); ret(c, M, yc, CW, hc, { f: '#000' }); T(c, chave, CX, yc + 3.4, { ...FM(S, 1.4), a: 'c', c: '#fff' });
  T(c, PIX.chave, CX, yc + 8.6, { ...FT(S), t: Math.min(5.4, 10 * (CW - 4) / larg(c, PIX.chave, { ...FT(S), t: 10 })), a: 'c', c: '#fff' });
  P(c, SEM_PRESSAO(p.fim), M + 1.5, yc + 11.7, CW - 3, { ...FX(S, 1.9, { w: 700 }), a: 'c', ent: 1.2, c: '#fff' });
}

function poster(ed, S, pxmm) {
  const pg = pagina(pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = (ed.poster && ed.poster.v) || [], e = S.espessura, o = FT(S);
  if (S.moldura !== 'nenhuma') {
    if (S.moldura === 'tracejada') { const d = [3, 1.8]; lin(c, 8, 8, 289, 8, e * 2, d); lin(c, 289, 8, 289, 202, e * 2, d); lin(c, 289, 202, 8, 202, e * 2, d); lin(c, 8, 202, 8, 8, e * 2, d); }
    else { rrect(c, 8, 8, 281, 194, S.moldura === 'arredondada' ? 6 : 0.6, { s: '#000', lw: e * 2.2 }); if (S.moldura === 'dupla') rrect(c, 10.2, 10.2, 276.6, 189.6, 0.4, { s: '#000', lw: e * 0.8 }); }
  }
  if (S.ornamento === 'cantos') [[12.4, 12.4, 1, 1], [284.6, 12.4, -1, 1], [12.4, 197.6, 1, -1], [284.6, 197.6, -1, -1]].forEach(([x, y, dx, dy]) => { lin(c, x, y, x + dx * 9, y, e * 3); lin(c, x, y, x, y + dy * 9, e * 3); });
  const L = 16, R = 281, tw = 196, tt = caso(S, POSTER.titulo, { titulo: true }), t = Math.min(10 * tw / larg(c, tt, { ...o, t: 10 }), 54), cap = capH(c, { ...o, t });
  T(c, tt, L, 17 + cap, { ...o, t }); const ysub = 17 + cap + Math.max(9.2, descH(c, tt, { ...o, t }) + 6.4); T(c, caso(S, POSTER.vida), L, ysub, FM(S, 4.4, { sp: 0.06 }));
  const px = 222, py = 16, pw = R - px, ph = 38; ret(c, px, py, pw, ph, { f: '#000' });
  const wi = pw - 10, u1 = caso(S, T1, { titulo: true }), u2 = caso(S, T2, { titulo: true }), u = Math.min(11, 10 * wi / Math.max(larg(c, u1, { ...o, t: 10 }), larg(c, u2, { ...o, t: 10 }))), uc = capH(c, { ...o, t: u });
  T(c, u1, px + pw / 2, py + 7.6 + uc, { ...o, t: u, a: 'c', c: '#fff' }); T(c, u2, px + pw / 2, py + 7.6 + uc * 2 + 2.4, { ...o, t: u, a: 'c', c: '#fff' });
  T(c, caso(S, COLETIVO) + ' · ' + ANO_R, px + pw / 2, py + ph - 4.4, { ...FM(S, 2.0), a: 'c', c: '#fff' });
  // gravura à esquerda, quatro frases à direita; as duas colunas terminam juntas em 194 mm
  const sx = 16, sy = Math.max(66, ysub + 8), fim = 194, sw = 150, bx = 176, bw = R - bx, gp = 4, bh = (fim - sy - 3 * gp) / 4;
  const hh = fim - sy - 12; plate(pg, S, id, sx, sy, sw, hh, { lpi: Math.min(S.lpi, 40) });
  P(c, credito(id), sx, sy + hh + 4.0, sw, FM(S, 2.1));
  if (vs.length) { const txt = vs.map(textoV).join(' · '), yv = sy + hh + 8.6, tv = ajusta(c, txt, sw, fim - yv + 0.6, FX(S, 2.8), 1.9); P(c, txt, sx, yv + 2.2, sw, FX(S, tv / S.escala)); }
  POSTER.ordem.forEach((fr, i) => {
    const y = sy + i * (bh + gp), txt = caso(S, fr); rrect(c, bx, y, bw, bh, S.moldura === 'arredondada' ? 3 : 0.4, { s: '#000', lw: e * 2 }); ret(c, bx, y, 8, bh, { f: '#000' }); T(c, String(i + 1), bx + 4, y + bh / 2 + 2.4, { ...o, t: 7, a: 'c', c: '#fff' });
    let tf = 11, ls; for (; tf > 4.2; tf -= 0.3) { ls = quebra(c, txt, bw - 15, { ...o, t: tf }); if (ls.length * capH(c, { ...o, t: tf }) + (ls.length - 1) * 2 <= bh - 6) break; }
    const cp = capH(c, { ...o, t: tf }), hl = ls.length * cp + (ls.length - 1) * 2; let yt = y + (bh - hl) / 2 + cp; ls.forEach((l) => { T(c, l, bx + 12, yt, { ...o, t: tf }); yt += cp + 2; });
  });
  return pg;
}

export default {
  id: 'custom', nome: 'Estilo próprio',
  desenha(ed, pxmm) {
    const S = { ...PADRAO, ...(ed.estilo || {}) }, SP = { ...PADRAO, ...(ed.estilo_poster || ed.estilo || {}) }, pgs = {};
    [[1, capa], [2, p2], [3, p3], [4, p4], [5, p5], [6, p6], [7, p7], [8, p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n], S); });
    return { pgs, poster: poster(ed, SP, pxmm) };
  },
};

// estilos prontos para partir de algum lugar (o app deixa mudar tudo)
export const PRESETS = {
  'Cartaz de rua': { ...PADRAO, titulo: 'Anton', texto: 'Archivo Narrow', mono: 'IBM Plex Mono', moldura: 'simples', ornamento: 'cantos', tratamento: 'pontos', lpi: 44, ganho: 0.9, mascara: 'ret', alinha: 'esq', faixa: 'cheia', espessura: 0.45, caixa: 1 },
  'Gravura clássica': { ...PADRAO, titulo: 'IM Fell English', texto: 'Old Standard TT', mono: 'IBM Plex Mono', moldura: 'dupla', ornamento: 'estrelas', tratamento: 'linhas', lpi: 40, ganho: 0.9, mascara: 'arco', alinha: 'centro', faixa: 'linha', espessura: 0.35, caixa: 0 },
  'Terminal 8-bit': { ...PADRAO, titulo: 'Silkscreen', texto: 'IBM Plex Mono', mono: 'Silkscreen', moldura: 'tracejada', ornamento: 'passos', tratamento: 'bayer', pix: 0.7, ganho: 0.9, mascara: 'ret', alinha: 'esq', faixa: 'cheia', espessura: 0.5, caixa: 1, escala: 0.94 },
  'Datilografado': { ...PADRAO, titulo: 'Special Elite', texto: 'Special Elite', mono: 'Special Elite', moldura: 'nenhuma', ornamento: 'pontos', tratamento: 'xerox', ganho: 0.9, mascara: 'rr', alinha: 'esq', faixa: 'linha', espessura: 0.4, caixa: 0, escala: 0.95 },
  'Placa de ferro': { ...PADRAO, titulo: 'Alfa Slab One', texto: 'Archivo Narrow', mono: 'IBM Plex Mono', moldura: 'arredondada', ornamento: 'linhas', tratamento: 'pontos', lpi: 32, ganho: 0.95, mascara: 'octo', alinha: 'centro', faixa: 'cheia', espessura: 0.55, caixa: 1 },
  'Laboratório': { ...PADRAO, titulo: 'Share Tech Mono', texto: 'IBM Plex Mono', mono: 'Share Tech Mono', moldura: 'dupla', ornamento: 'nenhum', tratamento: 'limiar', ganho: 0.9, mascara: 'circ', alinha: 'esq', faixa: 'linha', espessura: 0.3, caixa: 1, escala: 0.95 },
};
