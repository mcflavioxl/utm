// V29 · TABELA PERIÓDICA DO RAP DE ADULTO — cada página é a ficha de um elemento (número, símbolo, nome); a capa é o elemento U (Underground);
// o pôster é a tabela inteira, 118 símbolos reais, com os rótulos do rap de adulto nas casas aprovadas. Só o número atômico é impresso: nenhuma massa ou nome é citado de memória.
import { pagina, T, P, larg, capH, ret, lin, circ, poli, gravura, credito, PAG, vao } from '../motor/base.js';
import { paginas } from './kit.js';
import { textoV } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, T1, T2, FORMATO, ANO_R, ELEM_S, FAIXAS, T1_T } from '../dados/fixos.js';

const AN = 'Anton', NAR = 'Archivo Narrow', STM = 'Share Tech Mono', MONO = 'IBM Plex Mono', W = PAG.W, H = PAG.H, MI = 8.8, CW = W - 2 * MI;
const GRAO = { trat: 'grao', ganho: 0.72 };
const SIMB = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
if (SIMB.length !== 118) throw new Error('tabela: esperava 118 símbolos, tenho ' + SIMB.length);
const Z = (s) => SIMB.indexOf(s) + 1;
const ROT = { H: 'Pix R$1', He: 'Pix R$2', B: 'Pix R$5', Be: 'Beat', C: 'Vida', Mg: 'Manto', Cl: 'Saneamento', K: 'Karma', Ca: 'Cafuné', Mn: 'Muntu', Fe: 'Sangue', Co: 'Coletivo', Zn: 'Zine', Ge: 'Griot', Y: 'Yoda', In: 'Insurreição', Xe: 'Xerox', La: 'Laje', Lu: 'Luta', Au: 'Valor', Ra: 'Rima', Pa: 'Passe adiante', [ELEM_S]: T1_T };
const PAGINA = { 2: 'Ra', 3: 'Zn', 4: 'Au', 5: 'Ge', 6: 'Be', 7: 'Co', 8: 'H' };

function ficha(c, x, y, w, h, sim, sombra = true, t = 1) {              // casa da tabela: número, símbolo e rótulo
  if (sombra) ret(c, x + 0.7, y + 0.7, w, h, { f: '#000' }); ret(c, x, y, w, h, { f: '#fff', s: '#000', lw: 0.5 });
  T(c, String(Z(sim)), x + 1.0, y + 2.9 * t, { f: STM, t: 2.5 * t }); const ts = h * 0.56; T(c, sim, x + w / 2, y + h * 0.7 + capH(c, { f: AN, t: ts }) * 0.1, { f: AN, t: ts, a: 'c' }); const r = ROT[sim]; if (r) { const tf = Math.min(1.9 * t, (w - 1.2) / larg(c, r, { f: NAR, w: 700, t: 1 })); T(c, r, x + w / 2, y + h - 0.9, { f: NAR, w: 700, t: tf, a: 'c' }); }
}

const S = {
  MI, bot: 93.6, indNum: 5.0, wRef: 20.0, titF: { f: NAR, w: 700 }, cx: (s) => s.toUpperCase(), hImg: { p2: 15, p3: 13, p4: 15 }, nameT6: 2.9, gx6: 32.0,
  fonts: { corpo: NAR, corpoW: 600, mono: STM, sel: NAR, selW: 700, entre: 1.3 },
  nomes: { p2: 'VERSOS', p2t: 'PRIMEIRAS RIMAS', p3: 'NOTA', p4: 'DESTAQUE', p5: 'REFERÊNCIAS', p6: 'FAIXAS', p6t: ['LISTA DE', 'FAIXAS'], p7: 'JOGOS', p7t: 'ELEMENTOS EM JOGO', p8: 'PIX', p8t: 'PASSE ADIANTE' },
  cab(pg, n, nome) {
    const c = pg.ctx, sim = PAGINA[n]; ficha(c, MI, 6.4, 12.4, 14.4, sim, true, 1); T(c, nome, MI + 15.6, 13.6, { f: NAR, w: 700, t: 3.4, sp: 0.1 }); T(c, 'ELEMENTO ' + n + ' DE 8 · ' + (ROT[sim] || sim).toUpperCase(), MI + 15.6, 18.2, { f: STM, t: 1.55 }); lin(c, MI + 15.6, 20.6, W - MI, 20.6, 0.4); lin(c, MI + 15.6, 21.4, W - MI, 21.4, 0.12); return 25.0;
  },
  tit(c, s, ytop, o = {}) {
    const oo = { f: NAR, w: 700, sp: 0.01 }, ww = o.w_ || CW, t = Math.min((o.tmax || 10) * 1.05, 10 * ww / larg(c, s, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
    T(c, s, MI, ytop + cap, { ...oo, t }); return { t, cap, yb: ytop + cap, s: s, o: { ...oo, t } };
  },
  regua(c, y) { lin(c, MI, y, W - MI, y, 0.4); for (let i = 0; i < 18; i++) ret(c, MI + (CW - 0.4) * i / 18, y + 0.5, (CW - 0.4) / 18 - 0.3, 0.9, { f: '#000' }); },
  num(c, x, y, n, s = 2.5) { ret(c, x, y, s, s, { f: '#fff', s: '#000', lw: 0.35 }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: STM, t: s * 0.7 }) / 2, { f: STM, t: s * 0.7, a: 'c' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...GRAO, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.6 }); circ(c, x + w / 2, y + h / 2, w / 2 + 0.8, { s: '#000', lw: 0.14 }); return; }
    gravura(pg, id, x, y, w, h, { ...GRAO, ...o }); ret(c, x, y, w, h, { s: '#000', lw: 0.6 }); if (w > 24) { ret(c, x, y, 11.6, 2.8, { f: '#000' }); T(c, 'AMOSTRA', x + 5.8, y + 2.0, { f: NAR, w: 700, t: 1.45, a: 'c', c: '#fff', sp: 0.14 }); }
  },
  quadro(c, x, y, w, h) { ret(c, x + 0.7, y + 0.7, w, h, { f: '#000' }); ret(c, x, y, w, h, { f: '#fff', s: '#000', lw: 0.5 }); },
  barra(c, x, y, w, h, n) { const cw = w / 16; for (let i = 0; i < 16; i++) { const xx = x + i * cw + 0.15; ret(c, xx, y, cw - 0.3, h, i < n ? { f: '#000' } : { f: '#fff', s: '#000', lw: 0.16 }); T(c, String(i + 1), xx + (cw - 0.3) / 2, y + h / 2 + capH(c, { f: STM, t: 1.5 }) / 2, { f: STM, t: 1.5, a: 'c', c: i < n ? '#fff' : '#000' }); } },
  chave(c, x, y, w, h, fim) {
    ret(c, x + 0.8, y + 0.8, w, h, { f: '#000' }); ret(c, x, y, w, h, { f: '#fff', s: '#000', lw: 0.5 }); ret(c, x, y, w, 4.4, { f: '#000' }); T(c, 'ELEMENTO PIX · CHAVE · CELULAR', x + w / 2, y + 3.1, { f: NAR, w: 700, t: 1.6, a: 'c', c: '#fff', sp: 0.12 });
    T(c, PIX.chave, x + w / 2, y + 10.4, { f: AN, t: 5.4, a: 'c' }); P(c, fim, x + 1.8, y + 12.6, w - 3.6, { f: NAR, w: 600, t: 1.4, a: 'c', eq: true, ent: 1.1 }); void h;
  },
  rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.4, CW / larg(c, s, { f: STM, t: 1 })); lin(c, MI, 95.8, W - MI, 95.8, 0.16); T(c, s, W / 2, 98.8, { f: STM, t, a: 'c' }); },
  faixa() { },
};
const K = paginas(S);

function capa(ed, pg) {                                              // elemento U: Underground
  const c = pg.ctx, g = ed.g; ret(c, 6.4, 6.4, W - 12.8, H - 12.8, { s: '#000', lw: 0.7 }); T(c, 'TABELA PERIÓDICA DO', W / 2, 13.2, { f: NAR, w: 700, t: 2.3, a: 'c', sp: 0.26 }); T(c, 'RAP DE ADULTO', W / 2, 19.6, { f: AN, t: 5.4, a: 'c' });
  const x = MI, y = 23, w = CW, h = 43; ret(c, x + 1.0, y + 1.0, w, h, { f: '#000' }); ret(c, x, y, w, h, { f: '#fff', s: '#000', lw: 0.8 }); ret(c, x + 1.4, y + 1.4, w - 2.8, h - 2.8, { s: '#000', lw: 0.14 });
  T(c, String(Z(ELEM_S)), x + 3.4, y + 9.6, { f: STM, t: 6.4 }); const ts = 31; T(c, ELEM_S, x + w / 2, y + h * 0.64, { f: AN, t: ts, a: 'c' }); T(c, T1, x + w / 2, y + h - 8.2, { f: NAR, w: 700, t: 4.6, a: 'c', sp: 0.08 }); T(c, T2, x + w / 2, y + h - 3.6, { f: NAR, w: 600, t: 2.6, a: 'c', sp: 0.3 });
  const iy = y + h + 4.0, ih = 13; gravura(pg, g.capa, MI, iy, CW, ih, { ...GRAO, foco: [0.5, 0.5] }); ret(c, MI, iy, CW, ih, { s: '#000', lw: 0.6 }); T(c, FORMATO, MI, iy + ih + 6.2, { f: AN, t: 3.6 }); T(c, COLETIVO.toUpperCase(), W - MI, iy + ih + 6.2, { f: NAR, w: 700, t: 1.6, a: 'r', sp: 0.12 });
  const cr = credito(g.capa); T(c, cr, W / 2, 95.2, { f: STM, t: Math.min(1.25, CW / larg(c, cr, { f: STM, t: 1 })), a: 'c' }); void LUGAR;
}

function posicao(s) {                                                // [coluna 0..17, linha 0..8]
  const i = SIMB.indexOf(s), z = i + 1; if (z === 1) return [0, 0]; if (z === 2) return [17, 0];
  if (z <= 4) return [z - 3, 1]; if (z <= 10) return [12 + z - 5, 1]; if (z <= 12) return [z - 11, 2]; if (z <= 18) return [12 + z - 13, 2];
  if (z <= 36) return [z - 19, 3]; if (z <= 54) return [z - 37, 4]; if (z <= 56) return [z - 55, 5];
  if (z >= 57 && z <= 71) return [2 + z - 57, 7]; if (z <= 86) return [3 + z - 72, 5]; if (z <= 88) return [z - 87, 6];
  if (z >= 89 && z <= 103) return [2 + z - 89, 8]; return [3 + z - 104, 6];
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, cw = 14.6, ch = 16.0, gx = 17, gy = 30;
  ret(c, 12, 12, 273, 186, { s: '#000', lw: 0.9 }); T(c, 'TABELA PERIÓDICA DO RAP DE ADULTO', 17, 24, { f: NAR, w: 700, t: 4.2, sp: 0.2 }); T(c, COLETIVO.toUpperCase() + ' · ' + LUGAR.toUpperCase() + ' · ' + ANO_R, 280, 24, { f: STM, t: 2.5, a: 'r' });
  for (const s of SIMB) { const [col, row] = posicao(s), x = gx + col * cw, y = gy + row * ch + (row >= 7 ? 3.4 : 0), esp = !!ROT[s]; ret(c, x, y, cw - 0.5, ch - 0.5, esp ? { f: '#000' } : { f: '#fff', s: '#000', lw: 0.22 }); T(c, String(Z(s)), x + 0.9, y + 2.8, { f: STM, t: 2.3, c: esp ? '#fff' : '#000' }); const ts = 8.2; T(c, s, x + (cw - 0.5) / 2, y + ch * 0.66, { f: AN, t: ts, a: 'c', c: esp ? '#fff' : '#000' }); if (esp) { const r = ROT[s], tf = Math.min(2.3, (cw - 1.4) / larg(c, r, { f: NAR, w: 700, t: 1 })); T(c, r, x + (cw - 0.5) / 2, y + ch - 1.9, { f: NAR, w: 700, t: tf, a: 'c', c: '#fff' }); } }
  T(c, '*', gx + 2 * cw + (cw - 0.5) / 2, gy + 5 * ch + 11, { f: AN, t: 9, a: 'c' }); T(c, '**', gx + 2 * cw + (cw - 0.5) / 2, gy + 6 * ch + 11, { f: AN, t: 9, a: 'c' });
  const o = { f: AN }, tw = 84, t = Math.min(10 * tw / larg(c, T1, { ...o, t: 10 }), 15), cap = capH(c, { ...o, t }), tx = gx + 2 * cw + 1, ty = gy + 1.5; T(c, T1, tx, ty + cap, { ...o, t }); T(c, T2, tx, ty + 2 * cap + vao(c, { s: T1, o: { ...o, t } }, { s: T2, o: { ...o, t } }, 3), { ...o, t });
  vs.forEach((v, i) => P(c, textoV(v), tx + i * 29, ty + 2 * cap + 13, 27, { f: NAR, w: 600, t: 3.0, ent: 1.12 }));
  const ix = gx + 8 * cw + 2, iy = gy + 0.4, iw = 4 * cw - 3.5, ih = 3 * ch - 1; gravura(pg, id, ix, iy, iw, ih, { ...GRAO, foco: [0.5, 0.5] }); ret(c, ix, iy, iw, ih, { s: '#000', lw: 0.6 }); 
  const ly = gy + 9 * ch + 3.4 + 5; T(c, '* e ** : lantanídeos e actinídeos', gx, ly, { f: STM, t: 2.1 }); POSTER.ordem.forEach((fr, i) => T(c, fr, gx + 94 + (i % 2) * 90, ly - (i < 2 ? 0 : -4.6), { f: NAR, w: 700, t: 2.9 }));
  T(c, credito(id), 280, ly + 9.6, { f: STM, t: 1.7, a: 'r' }); void poli;
  return pg;
}

export default {
  id: 'tabela', nome: 'Tabela Periódica',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
