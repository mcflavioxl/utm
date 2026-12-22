// V28 · CARTILHA — o zine é uma cartilha de alfabetização: bloquinhos de letra, "A de …", pauta de caligrafia, sombra dura de livro escolar.
// A capa é feita de bloquinhos; o pôster é o quadro do alfabeto, A a Z, com palavras tiradas dos próprios versos do EP (nenhuma inventada).
import { DUR, MAIOR, INI, TEM_TEMPO } from './tempo.js';
import { LETRA } from '../dados/letra.js';
import { pagina, T, P, larg, capH, ascH, descH, ret, lin, circ, poli, gravura, credito, PAG, quebra } from '../motor/base.js';
import { paginas } from './kit.js';
import { textoV, VERSOS } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, TITULO, T1, T2, FORMATO, FAIXAS } from '../dados/fixos.js';
import { rng } from '../motor/semente.js';

const AN = 'Anton', NAR = 'Archivo Narrow', RB = 'Reenie Beanie', W = PAG.W, H = PAG.H, MI = 8.8, CW = W - 2 * MI;
const BAY = { trat: 'bayer', ganho: 0.95, pix: 0.27 };
const sombra = (c, x, y, w, h, d = 0.9) => { ret(c, x + d, y + d, w, h, { f: '#000' }); ret(c, x, y, w, h, { f: '#fff', s: '#000', lw: 0.5 }); };
function bloco(c, x, y, s, letra, cheio, rot = 0, f = AN) {                // bloquinho de brinquedo (cheio = preto com letra branca)
  c.save(); c.translate(x + s / 2, y + s / 2); c.rotate(rot); ret(c, -s / 2, -s / 2, s, s, cheio ? { f: '#000' } : { f: '#fff', s: '#000', lw: 0.4 }); if (!cheio) ret(c, -s / 2 + 0.45, -s / 2 + 0.45, s - 0.9, s - 0.9, { s: '#000', lw: 0.12 });
  const t = s * 0.74; T(c, letra, 0, capH(c, { f, t }) / 2, { f, t, a: 'c', c: cheio ? '#fff' : '#000' }); c.restore();
}
function pauta(c, x1, x2, y, esc = 1.0) {                                    // pauta de caligrafia: linha de cima, meia dupla pontilhada, base grossa
  lin(c, x1, y - 2 * esc, x2, y - 2 * esc, 0.12); lin(c, x1, y - esc, x2, y - esc, 0.12, [0.6, 0.7]); lin(c, x1, y, x2, y, 0.34); lin(c, x1, y + esc, x2, y + esc, 0.12);
}

function caligrafia(c, x1, x2, y, o) {                                        // as quatro linhas da palavra: alto do l, alto do x, base e pé do p, medidas na própria letra
  const lx = (yy, lw, d) => lin(c, x1, yy, x2, yy, lw, d); lx(y - ascH(c, 'l', o), 0.12); lx(y - ascH(c, 'x', o), 0.14, [0.7, 0.8]); lx(y, 0.34); lx(y + descH(c, 'p', o), 0.12);
}

const S = {
  MI, bot: 93.6, indNum: 5.0, wRef: 20.0, titF: { f: AN, w: 400 }, cx: (s) => s.toUpperCase(), hImg: { p2: 15, p3: 13, p4: 15 }, nameT6: 2.9, gx6: 32.0,
  fonts: { corpo: NAR, corpoW: 600, mono: NAR, sel: AN, selW: 400, entre: 1.3 },
  nomes: { p2: 'VERSOS', p2t: 'PRIMEIRAS RIMAS', p3: 'NOTA', p4: 'DESTAQUE', p5: 'REFERÊNCIAS', p6: 'FAIXAS', p6t: ['LISTA DE', 'FAIXAS'], p7: 'JOGOS', p7t: 'OITO JOGOS + ENTRADA', p8: 'PIX', p8t: 'PASSE ADIANTE' },
  cab(pg, n, nome) {
    const c = pg.ctx; bloco(c, MI, 6.8, 8.6, nome[0], true, -0.05); T(c, 'de', MI + 10.4, 13.9, { f: NAR, w: 700, t: 2.6, i: true }); T(c, nome, MI + 14.4, 14.2, { f: AN, t: 5.4 });
    sombra(c, W - MI - 11.6, 6.6, 11.0, 8.6, 0.7); T(c, 'LIÇÃO', W - MI - 6.1, 9.8, { f: NAR, w: 700, t: 1.3, a: 'c', sp: 0.12 }); T(c, String(n), W - MI - 6.1, 13.9, { f: AN, t: 3.7, a: 'c' }); pauta(c, MI, W - MI, 19.6, 0.9); return 22.8;
  },
  tit(c, s, ytop, o = {}) {
    const oo = { f: AN, w: 400, sp: 0.01 }, ww = o.w_ || CW, t = Math.min(o.tmax || 10, 10 * ww / larg(c, s, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
    T(c, s, MI, ytop + cap, { ...oo, t }); return { t, cap, yb: ytop + cap, s: s, o: { ...oo, t } };
  },
  regua(c, y) { pauta(c, MI, W - MI, y + 0.2, 0.6); },
  num(c, x, y, n, s = 2.5) { poli(c, [[x + s / 2, y - 0.2], [x + s + 0.2, y + s / 2], [x + s / 2, y + s + 0.2], [x - 0.2, y + s / 2]], { f: '#000' }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: AN, t: s * 0.62 }) / 2, { f: AN, t: s * 0.62, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...BAY, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.6 }); circ(c, x + w / 2 + 0.5, y + h / 2 + 0.5, w / 2, { s: '#000', lw: 0.3 }); return; }
    ret(c, x + 0.9, y + 0.9, w, h, { f: '#000' }); gravura(pg, id, x, y, w, h, { ...BAY, ...o }); ret(c, x, y, w, h, { s: '#000', lw: 0.6 });
  },
  quadro(c, x, y, w, h) { sombra(c, x, y, w - 0.9, h - 0.9, 0.9); },
  tempo6(c, x, y, w, h, f, i) { const n = DUR[i] ? Math.round(DUR[i] / 15) : 0, s = Math.min(2.2, h, w / 14 - 0.12); if (!n) { ret(c, x, y + (h - s) / 2, s, s, { s: '#000', lw: 0.2, dash: [0.4, 0.4] }); return; } for (let k = 0; k < n; k++) bloco(c, x + k * (s + 0.12), y + (h - s) / 2, s, String.fromCharCode(65 + k), true, 0, NAR); },
  legTempo: 'soletrando o tempo: cada letra, 15 segundos',
  barra(c, x, y, w, h, n) { const cw = w / 16, s = Math.min(h, cw - 0.3); for (let i = 0; i < 16; i++) bloco(c, x + i * cw + (cw - s) / 2, y + (h - s) / 2, s, String.fromCharCode(65 + i), i < n, 0, NAR); },
  chave(c, x, y, w, h, fim) {
    ret(c, x + 0.9, y + 0.9, w, h, { f: '#000' }); ret(c, x, y, w, h, { f: '#fff', s: '#000', lw: 0.5 }); bloco(c, x + 1.6, y + 1.6, 7.4, 'P', true); T(c, 'DE PIX · CHAVE · CELULAR', x + 10.4, y + 4.0, { f: NAR, w: 700, t: 1.8, sp: 0.1 });
    T(c, PIX.chave, x + w / 2, y + 9.9, { f: AN, t: 4.8, a: 'c' }); P(c, fim, x + 1.8, y + 12.0, w - 3.6, { f: NAR, w: 600, t: 1.4, a: 'c', eq: true, ent: 1.1 }); void h;
  },
  rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.4, CW / larg(c, s, { f: NAR, t: 1 })); pauta(c, MI, W - MI, 95.8, 0.5); T(c, s, W / 2, 98.8, { f: NAR, w: 600, t, a: 'c' }); },
  faixa() { },
};
const K = paginas(S);

function capa(ed, pg) {                                              // a capa da cartilha: bloquinhos
  const c = pg.ctx, g = ed.g, r = rng(ed.semente); ret(c, 6.4, 6.4, W - 12.8, H - 12.8, { s: '#000', lw: 0.9 }); ret(c, 7.6, 7.6, W - 15.2, H - 15.2, { s: '#000', lw: 0.16 });
  T(c, 'CARTILHA DO', W / 2, 14.2, { f: NAR, w: 700, t: 2.0, a: 'c', sp: 0.3 }); T(c, 'RAP DE ADULTO', W / 2, 21.2, { f: AN, t: 5.6, a: 'c' }); pauta(c, MI, W - MI, 25.6, 0.9);
  const fila = (txt, y, s) => { const g1 = 0.5, tot = txt.length * s + (txt.length - 1) * g1, x0 = (W - tot) / 2; [...txt].forEach((ch, i) => { if (ch !== ' ') bloco(c, x0 + i * (s + g1), y, s, ch, i % 2 === 0, (r() - 0.5) * 0.12); }); };
  const cabe = (t) => (W - 2 * MI - (t.length - 1) * 0.5) / t.length;
  if (Math.min(cabe(T1), cabe(T2)) >= 4.7) { fila(T1, 30.4, 4.7); fila(T2, 36.2, 4.7); } else { const s1 = Math.min(4.9, cabe(T1)), s2 = Math.min(11.6 - s1, cabe(T2), 7.2); fila(T1, 29.4, s1); fila(T2, 30.1 + s1 + 0.4, s2); }
  const iy = 44.6, ih = 34; ret(c, MI + 0.9, iy + 0.9, CW, ih, { f: '#000' }); gravura(pg, g.capa, MI, iy, CW, ih, { ...BAY, foco: [0.5, 0.5] }); ret(c, MI, iy, CW, ih, { s: '#000', lw: 0.6 });
  T(c, FORMATO, MI, 85.2, { f: AN, t: 4.6 }); T(c, COLETIVO.toUpperCase(), W - MI, 85.2, { f: NAR, w: 700, t: 1.9, a: 'r', sp: 0.14 }); T(c, 'LIÇÃO 1', MI, 90.0, { f: NAR, w: 700, t: 1.7, sp: 0.2 }); T(c, LUGAR.toUpperCase(), W - MI, 90.0, { f: NAR, w: 700, t: 1.3, a: 'r', sp: 0.1 });
  const cr = credito(g.capa); T(c, cr, W / 2, 95.0, { f: NAR, w: 600, t: Math.min(1.25, CW / larg(c, cr, { f: NAR, t: 1 })), a: 'c' });
}

// frase sem ' · ': parte nas palavras, a primeira linha um pouco mais curta (vai no corpo maior)
const metade = (fr) => { const p = fr.split(' '); let k = 1, best = 1e9; for (let i = 1; i < p.length; i++) { const d = Math.abs(p.slice(0, i).join(' ').length * 1.6 - p.slice(i).join(' ').length); if (d < best) { best = d; k = i; } } return [p.slice(0, k).join(' '), p.slice(k).join(' ')]; };
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const OCAS = new Set(('que com sem não uma uns umas tem têm vem bem mais mas por pra pro pras pros para dos das nos nas seu sua seus suas meu minha meus minhas teu tua teus tuas ele ela eles elas isso esse essa esses essas este esta estes estas aquilo aquele aquela como quando onde quem qual porque tudo todo toda todos todas cada muito muita muitos pouco também ainda até entre sobre tanto tão são ser era foi está estou estamos estão tava vai vou vão vamos vamo tamo ter tinha tenho temos faz fazer faço fiz dar deu dão pode posso quer quero sei sabe vejo ver viu aqui ali agora hoje sempre nunca então assim depois antes nele nela dele dela num numa pelo pela pelos pelas qualquer outro outra outros mesmo mesma algo algum alguma nosso nossa nossos nossas havia haja digo disse diz tipo coisa coisas nem seja sou somos fosse sendo nesse nessa nesses desse dessa deste desta nós nóis você lhe lado vez vezes tive foram fui').split(' '));
function palavras(ed) {                                              // para cada letra, uma palavra da letra: a escolhida à mão (ed.alfabeto) ou, no sorteio, a primeira palavra de peso (frases do pôster primeiro, a letra inteira por último)
  if (ed.alfabeto) return ed.alfabeto;
  const grupos = [POSTER.ordem, ed.poster.v.map(textoV), [textoV(ed.p4.destaque), ...ed.p4.v.map(textoV)], ed.p2.map(textoV), VERSOS.map((v) => v.t.replace(/ \/ /g, ' ')), Object.values(LETRA).flat()], mapa = {};
  for (const gr of grupos) for (const fr of gr) fr.split(/[^A-Za-zÀ-ÿ]+/).forEach((w, i) => { const x = w.toLowerCase(), L = norm(w)[0]; if (w.length < 3 || w.length > 11 || OCAS.has(x) || (gr !== POSTER.ordem && i && w[0] !== x[0])) return; if (L >= 'A' && L <= 'Z' && !mapa[L]) mapa[L] = x; });   // nome próprio no meio da linha fica de fora
  return mapa;
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, map = palavras(ed);
  ret(c, 12, 12, 273, 186, { s: '#000', lw: 0.9 }); T(c, 'CARTILHA DO RAP DE ADULTO', 18, /[ÁÀÂÃÉÊÍÓÔÕÚ]/.test(TITULO) ? 18.2 : 21.6, { f: NAR, w: 700, t: 3.2, sp: 0.3 });
  const o = { f: AN }, nD = Math.max(...vs.map((v) => quebra(c, textoV(v), 48, { f: RB, t: 4.8 }).length)), capMax = 55 - 9.4 - 1.8 - (nD - 1) * 4.8 - 24.0;   // o título cede altura quando o ditado tem duas linhas
  const t = Math.min(10 * 150 / larg(c, TITULO, { ...o, t: 10 }), 22, 10 * capMax / capH(c, { ...o, t: 10 })); T(c, TITULO, 18, 22.4 + capH(c, { ...o, t }) + 1.6, { ...o, t }); const ty = 22.4 + capH(c, { ...o, t }) + 1.6;
  T(c, 'ditado:', 18, ty + 9.4, { f: NAR, w: 700, t: 2.4, i: true }); vs.forEach((v, i) => { const tx = textoV(v); let tf = 5.4; for (; tf > 3.4; tf -= 0.2) { const n = Math.round(P(c, tx, 0, 0, 48, { f: RB, t: tf, ent: 1.0, dry: true }) / tf); if (ty + 9.4 + (n - 1) * tf + 0.35 * tf <= 55) break; } P(c, tx, 36 + i * 52, ty + 9.4, 48, { f: RB, t: tf, ent: 1.0 }); });
  const ix = 221, iy = 17, iw = 58, ih = 30; ret(c, ix + 1, iy + 1, iw, ih, { f: '#000' }); gravura(pg, id, ix, iy, iw, ih, { ...BAY, foco: [0.5, 0.5] }); ret(c, ix, iy, iw, ih, { s: '#000', lw: 0.6 }); T(c, credito(id), ix + iw, iy + ih + 4.2, { f: NAR, w: 600, t: 1.6, a: 'r' });
  const gx = 18, gy = 56, cols = 7, rows = 4, cw = (261 - 0) / cols, ch = (194 - gy - 2) / rows;
  for (let k = 0; k < 28; k++) {
    const col = k % cols, row = (k / cols) | 0, x = gx + col * cw, y = gy + row * ch, L = k < 26 ? String.fromCharCode(65 + k) : null;
    if (k === 27) continue; if (k === 26) { const ww = 2 * cw - 1.6; ret(c, x + 0.9, y + 0.9, ww, ch - 1.6, { f: '#000' }); ret(c, x, y, ww, ch - 1.6, { f: '#fff', s: '#000', lw: 0.5 }); const [l1, l2] = POSTER.vida.includes(' · ') ? POSTER.vida.split(' · ') : (POSTER.vidaPartes || metade(POSTER.vida)); const o1 = { f: AN, t: 8.6 }, o2 = { f: NAR, w: 700, t: 4.0, sp: 0.12 }; const t1 = Math.min(8.6, 8.6 * (ww - 6) / larg(c, l1, o1)), t2 = Math.min(4.0, 4.0 * (ww - 6) / larg(c, l2, o2)); T(c, l1, x + ww / 2, y + ch / 2 - 2.0, { ...o1, t: t1, a: 'c' }); pauta(c, x + 6, x + ww - 6, y + ch / 2 + 1.6, 1.2); T(c, l2, x + ww / 2, y + ch / 2 + 11, { ...o2, t: t2, a: 'c' }); continue; }
    ret(c, x, y, cw - 1.6, ch - 1.6, { s: '#000', lw: 0.4 });
    bloco(c, x + 2.2, y + 2.2, 13.4, L, true, 0); const w = map[L]; const by = y + ch - 6.2; let tf = 10.4; if (w) for (; tf > 4; tf -= 0.2) if (larg(c, w, { f: NAR, w: 700, t: tf }) <= cw - 8) break;
    caligrafia(c, x + 2.2, x + cw - 3.8, by, { f: NAR, w: 700, t: tf });
    if (w) { T(c, w, x + 2.8, by - 0.15, { f: NAR, w: 700, t: tf }); T(c, L + L.toLowerCase(), x + cw - 3.8, y + 8.6, { f: NAR, w: 600, t: 3.4, a: 'r' }); }
    else { T(c, L + L.toLowerCase(), x + cw - 3.8, y + 8.6, { f: NAR, w: 600, t: 3.4, a: 'r' }); for (let q = 0; q < 3; q++) circ(c, x + 6 + q * 4, by - 1.6, 0.8, { f: '#000' }); }
  }
  return pg;
}

export default {
  id: 'cartilha', nome: 'Cartilha',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
