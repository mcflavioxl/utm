// V26 · O BOLETIM — o zine é um jornal: cabeçalho de edição, filete grosso-fino, manchete em Alfa Slab, foto em retícula, classificados e expediente.
// Nada de notícia inventada: as manchetes são as frases do EP, o índice é a estrutura real da folha e o pôster é a primeira página.
import { pagina, T, P, larg, capH, ret, lin, circ, poli, gravura, credito, PAG, vao, descH, quebra } from '../motor/base.js';
import { paginas } from './kit.js';
import { textoV } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, TITULO, T1, T2, FORMATO, ANO_R, TIPO_T, NUM_EXT, FAIXAS, DO_TIPO_T } from '../dados/fixos.js';

const SL = 'Alfa Slab One', SER = 'Old Standard TT', NAR = 'Archivo Narrow', MONO = 'IBM Plex Mono', W = PAG.W, H = PAG.H, MI = 8.8, CW = W - 2 * MI;
const FOTO = { trat: 'pontos', lpi: 54, ang: 45, ganho: 1.0 };
const filete = (c, x1, x2, y, g = 0.7) => { lin(c, x1, y, x2, y, g); lin(c, x1, y + g * 0.5 + 0.55, x2, y + g * 0.5 + 0.55, 0.14); };
const tarja = (c, x, y, w, h, txt, t = 1.7, f = NAR, wt = 700) => { ret(c, x, y, w, h, { f: '#000' }); T(c, txt, x + w / 2, y + h / 2 + capH(c, { f, w: wt, t }) / 2, { f, w: wt, t, a: 'c', c: '#fff', sp: 0.14 }); };
function pontilhado(c, x1, x2, y, lw = 0.2) { lin(c, x1, y, x2, y, lw, [0.18, 0.7]); }

const S = {
  MI, bot: 93.6, indNum: 5.0, wRef: 20.0, titF: { f: SL, w: 400 }, cx: (s) => s, hImg: { p2: 15, p3: 13, p4: 15 }, nameT6: 2.9, gx6: 32.0, lim6: 93.7,
  fonts: { corpo: SER, corpoW: 400, mono: MONO, sel: NAR, selW: 700, entre: 1.3 },
  nomes: { p2: 'VERSOS', p2t: 'Versos ' + DO_TIPO_T, p3: 'NOTA DA REDAÇÃO', p4: 'DESTAQUE', p5: 'LEITURAS', p6: 'PROGRAMAÇÃO', p6t: ['Programação', DO_TIPO_T], p7: 'JOGOS', p7t: 'Oito jogos + entrada', p8: 'EXPEDIENTE', p8t: 'Expediente' },
  cab(pg, n, nome) {
    const c = pg.ctx; filete(c, MI, W - MI, 7.0, 0.8); T(c, 'O BOLETIM', MI, 14.2, { f: SL, t: 3.7 }); T(c, 'PÁG. ' + n, W - MI, 14.2, { f: NAR, w: 700, t: 1.8, a: 'r', sp: 0.14 });
    T(c, LUGAR.toUpperCase() + ' · ' + ANO_R, MI, 17.4, { f: SER, t: 1.4, sp: 0.04 }); lin(c, MI, 18.6, W - MI, 18.6, 0.14);
    const w = larg(c, nome, { f: NAR, w: 700, t: 1.8, sp: 0.14 }) + 3.4; tarja(c, MI, 19.8, w, 3.8, nome, 1.8); return 26.6;
  },
  tit(c, s, ytop, o = {}) {
    const oo = { f: SL, w: 400 }, ww = o.w_ || CW, t = Math.min(o.tmax || 10, 10 * ww / larg(c, s, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
    T(c, s, MI, ytop + cap, { ...oo, t }); return { t, cap, yb: ytop + cap, s: s, o: { ...oo, t } };
  },
  regua(c, y) { filete(c, MI, W - MI, y - 0.3, 0.5); },
  num(c, x, y, n, s = 2.5) { ret(c, x, y, s, s, { f: '#000' }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: SL, t: s * 0.7 }) / 2, { f: SL, t: s * 0.7, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...FOTO, lpi: 62, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.5 }); circ(c, x + w / 2, y + h / 2, w / 2 + 0.7, { s: '#000', lw: 0.14 }); return; }
    gravura(pg, id, x, y, w, h, { ...FOTO, ...o }); ret(c, x, y, w, h, { s: '#000', lw: 0.5 }); if (w > 24) { ret(c, x, y + h - 2.6, 8.4, 2.6, { f: '#fff', s: '#000', lw: 0.3 }); T(c, 'GRAVURA', x + 4.2, y + h - 0.75, { f: NAR, w: 700, t: 1.3, a: 'c', sp: 0.12 }); }
  },
  quadro(c, x, y, w, h) { lin(c, x, y, x + w, y, 0.9); lin(c, x, y + h, x + w, y + h, 0.9); lin(c, x, y, x, y + h, 0.2); lin(c, x + w, y, x + w, y + h, 0.2); lin(c, x, y + 0.9, x + w, y + 0.9, 0.14); lin(c, x, y + h - 0.9, x + w, y + h - 0.9, 0.14); },
  barra(c, x, y, w, h, n) { const cw = w / 16, r = Math.min(h / 2, cw / 2 - 0.15); for (let i = 0; i < 16; i++) circ(c, x + i * cw + cw / 2, y + h / 2, r, i < n ? { f: '#000' } : { s: '#000', lw: 0.2 }); },
  chave(c, x, y, w, h, fim) {
    ret(c, x, y, w, h, { f: '#000' }); ret(c, x + 0.8, y + 0.8, w - 1.6, h - 1.6, { s: '#fff', lw: 0.16 }); T(c, 'CLASSIFICADOS · CHAVE PIX · CELULAR', x + w / 2, y + 3.9, { f: NAR, w: 700, t: 1.45, a: 'c', c: '#fff', sp: 0.1 });
    T(c, PIX.chave, x + w / 2, y + 8.9, { f: SL, t: 4.6, a: 'c', c: '#fff' }); P(c, fim, x + 1.8, y + 11.3, w - 3.6, { f: SER, w: 400, t: 1.5, a: 'c', eq: true, ent: 1.15, c: '#fff' });
  },
  rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.4, CW / larg(c, s, { f: SER, t: 1 })); filete(c, MI, W - MI, 95.0, 0.5); T(c, s, W / 2, 99.4, { f: SER, t, a: 'c' }); },
  legTempo: 'embaixo do nome, a entrada no disco; à direita, a duração',
  tempo6(c, x, y, w, h) { pontilhado(c, x, x + w + 0.4, y + h / 2 + 0.5); },
  faixa(c, x, y, w, h, f) { if (f.bpm) pontilhado(c, x + 0.2, x + w - 0.2, y + h * 0.55); },
};
const K = paginas(S);

function capa(ed, pg) {                                              // primeira página
  const c = pg.ctx, g = ed.g; ret(c, 6.4, 6.4, W - 12.8, H - 12.8, { s: '#000', lw: 0.7 }); ret(c, 7.4, 7.4, W - 14.8, H - 14.8, { s: '#000', lw: 0.14 });
  T(c, COLETIVO.toUpperCase(), MI, 12.2, { f: NAR, w: 700, t: 1.6, sp: 0.16 }); T(c, ANO_R, W - MI, 12.2, { f: NAR, w: 700, t: 1.6, a: 'r', sp: 0.16 }); filete(c, MI, W - MI, 13.8, 0.6);
  const o = { f: SL, w: 400 }, t = Math.min(10 * (CW - 0.4) / larg(c, T1, { ...o, t: 10 }), 99), cap = capH(c, { ...o, t });
  const vt = vao(c, { s: T1, o: { ...o, t, a: 'c' } }, { s: T2, o: { ...o, t, a: 'c' } }, 2.3); T(c, T1, W / 2, 17.6 + cap, { ...o, t, a: 'c' }); T(c, T2, W / 2, 17.6 + 2 * cap + vt, { ...o, t, a: 'c' }); const yf = 17.6 + 2 * cap + 3.3 + vt; filete(c, MI, W - MI, yf, 0.8);
  T(c, 'EDIÇÃO ÚNICA', MI, yf + 4.9, { f: NAR, w: 700, t: 1.45, sp: 0.16 }); T(c, LUGAR.toUpperCase(), W - MI, yf + 4.9, { f: NAR, w: 700, t: 1.45, a: 'r', sp: 0.1 }); lin(c, MI, yf + 6.4, W - MI, yf + 6.4, 0.14);
  const hl = 'Rap de adulto, em ' + (NUM_EXT[FAIXAS.length] || String(FAIXAS.length)).toLowerCase() + ' faixas', th = Math.min(4.6, 10 * CW / larg(c, hl, { f: SL, t: 10 }));
  const iy = yf + 8.4, ih = Math.min(24, 96.0 - (27.1 + capH(c, { f: SL, t: th })) - iy);   // a foto cede altura quando o título é alto: o sumário tem de caber dentro da moldura
  gravura(pg, g.capa, MI, iy, CW, ih, { ...FOTO, lpi: 50, foco: [0.5, 0.5] }); ret(c, MI, iy, CW, ih, { s: '#000', lw: 0.5 });
  const cr = credito(g.capa); T(c, cr, MI, iy + ih + 2.6, { f: SER, t: Math.min(1.2, CW / larg(c, cr, { f: SER, t: 1 })) });
  const hy = iy + ih + 5.6; T(c, hl, MI, hy + capH(c, { f: SL, t: th }), { f: SL, t: th });
  const by = hy + capH(c, { f: SL, t: th }) + 3.8; ret(c, MI, by, CW, 3.6, { f: '#000' }); T(c, 'NESTA EDIÇÃO', W / 2, by + 2.6, { f: NAR, w: 700, t: 1.6, a: 'c', c: '#fff', sp: 0.2 });
  [['Versos', 'pág. 2'], ['Referências', 'pág. 5'], ['Faixas', 'pág. 6'], ['Jogos', 'pág. 7'], ['Pôster', 'no verso']].forEach(([a, b], i) => { const yy = by + 7.5 + i * 2.55; T(c, a, MI, yy, { f: SER, t: 1.7 }); T(c, b, W - MI, yy, { f: SER, t: 1.7, a: 'r' }); pontilhado(c, MI + larg(c, a, { f: SER, t: 1.7 }) + 0.8, W - MI - larg(c, b, { f: SER, t: 1.7 }) - 0.8, yy - 0.4, 0.16); });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, o = { f: SL, w: 400 };
  ret(c, 12, 12, 273, 186, { s: '#000', lw: 0.9 }); ret(c, 13.6, 13.6, 269.8, 182.8, { s: '#000', lw: 0.18 });
  T(c, COLETIVO.toUpperCase(), 20, 22, { f: NAR, w: 700, t: 3.0, sp: 0.2 }); T(c, ANO_R, 277, 22, { f: NAR, w: 700, t: 3.0, a: 'r', sp: 0.2 }); T(c, 'EDIÇÃO ÚNICA · RAP DE ADULTO', 148.5, 22, { f: NAR, w: 700, t: 3.0, a: 'c', sp: 0.2 }); filete(c, 20, 277, 25, 1.2);
  const t0 = 10 * 257 / larg(c, TITULO, { ...o, t: 10 }); let t = Math.min(t0, t0 * 19 / capH(c, { ...o, t: t0 })); const desce = () => Math.max(5, descH(c, TITULO, { ...o, t }) + 1.5); while (capH(c, { ...o, t }) + desce() > 24.05 && t > 8) t -= 0.2;   // cedilha não atravessa o fio
  const cap = capH(c, { ...o, t }); T(c, TITULO, 148.5, 31 + cap, { ...o, t, a: 'c' }); const my = 31 + cap + desce(); filete(c, 20, 277, my, 1.4);   // título curto não cresce a ponto de empurrar a 4ª manchete sobre CITAÇÕES
  T(c, LUGAR.toUpperCase(), 20, my + 8.2, { f: NAR, w: 700, t: 2.6, sp: 0.16 }); T(c, FORMATO, 277, my + 8.2, { f: NAR, w: 700, t: 2.6, a: 'r', sp: 0.16 }); lin(c, 20, my + 10.6, 277, my + 10.6, 0.16);
  const iy = my + 14, ix = 20, iw = 124, ih = 66; gravura(pg, id, ix, iy, iw, ih, { ...FOTO, lpi: 46, foco: [0.5, 0.5] }); ret(c, ix, iy, iw, ih, { s: '#000', lw: 0.7 }); T(c, credito(id), ix, iy + ih + 4.6, { f: SER, t: 2.2 });
  // quatro manchetes: a primeira grande, as três de baixo no mesmo corpo; os vãos se repartem, e com frase comprida quem cede é o corpo, nunca o fio
  const hx = 156, hw = 121, Hm = 142.6 - iy, fr = POSTER.ordem, bl = (f, t) => { const n = quebra(c, f, hw, { ...o, t }).length; return { n, h: capH(c, { ...o, t }) + (n - 1) * 1.12 * t + 0.14 * t }; };
  let t1 = 13, t2 = 6.4, hy = iy; while (t1 > 5 && (bl(fr[0], t1).n > 2 || (bl(fr[0], t1).n === 2 && t1 > 10.6))) t1 -= 0.2; while (t2 > 4 && fr.slice(1).some((f) => bl(f, t2).n > 2)) t2 -= 0.1;
  const soma = () => bl(fr[0], t1).h + fr.slice(1).reduce((u, f) => u + bl(f, t2).h, 0); while (soma() + 6 * 2.6 > Hm && t2 > 3.8) { t2 -= 0.1; if (t1 > t2 * 1.55) t1 -= 0.15; }
  const vaoM = Math.min(6.4, (Hm - soma()) / 6); fr.forEach((f, i) => { const tf = i ? t2 : t1; P(c, f, hx, hy + capH(c, { ...o, t: tf }), hw, { ...o, t: tf, ent: 1.12 }); hy += bl(f, tf).h + vaoM; if (i < fr.length - 1) { lin(c, hx, hy, hx + hw, hy, i === 0 ? 0.6 : 0.16); hy += vaoM; } });
  const vy = 150, cw = 257 / Math.max(1, vs.length); filete(c, 20, 277, vy - 4, 0.8); tarja(c, 20, vy - 1, 26, 4.8, 'CITAÇÕES', 2.4);
  vs.forEach((v, i) => { const x = 20 + i * cw; const tx = textoV(v); const dw = larg(c, tx[0], { f: SL, t: 15 }) + 1.8; T(c, tx[0], x, vy + 18, { f: SL, t: 15 }); P(c, tx.slice(1), x + dw, vy + 12, cw - dw - 8, { f: SER, w: 400, t: 5.2, i: true, ent: 1.2 }); if (i) lin(c, x - 5.5, vy + 6, x - 5.5, vy + 32, 0.16); });
  filete(c, 20, 277, 184.6, 0.6); void poli;
  return pg;
}

export default {
  id: 'boletim', nome: 'O Boletim',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
