// MIMEÓGRAFO · estética exclusiva de VERSÁTIL (2022). A primeira faixa é "Já Fui Seu Professor": a capa é uma prova rodada no mimeógrafo,
// e o mimeógrafo também foi a gráfica da poesia marginal dos anos 70. Matriz falhada, entrelinha torta, nome a caneta. Pôster = caça-palavras.
import { pagina, T, larg, capH, ret, lin, circ, rng, PAG } from '../motor/base.js';
import { mao } from '../motor/mao.js';
import { traca } from './trilho.js';
import { FAIXAS, FORMATO, POSTER } from '../dados/fixos.js';
import { OBRA } from '../dados/obra.js';
import { P, gravura } from '../motor/base.js';
import { W as LARG, titulo, creditoEm, estetica, lombadaDireita, FONE } from './pele.js';
const SE = 'Special Elite', MARC = 'Reenie Beanie', W = PAG.W, H = PAG.H;
// falhas de matriz: riscos e buracos brancos por cima do que já foi impresso (o estêncil de cera rachou)
function falhas(c, r, x, y, w, h, n) { for (let i = 0; i < n; i++) { const xx = x + r() * w, yy = y + r() * h; if (r() < 0.75) { const l = 0.5 + r() * 2.4, a = r() * 0.4 - 0.2; lin(c, xx, yy, xx + l * Math.cos(a), yy + l * Math.sin(a), 0.06 + r() * 0.1, null, '#fff'); } else circ(c, xx, yy, 0.06 + r() * 0.16, { f: '#fff' }); } }
// texto datilografado: cada letra com um tiquinho de altura e giro diferentes
function dat(c, r, s, x, y, o) { const w = larg(c, 'n', o); let xx = o.a === 'c' ? x - s.length * w / 2 : x; for (const ch of s) { if (ch !== ' ') T(c, ch, xx + w / 2, y + (r() - 0.5) * o.t * 0.07, { ...o, a: 'c', rot: (r() - 0.5) * 0.045 }); xx += w; } return xx; }
export function capa(ed, pg) {
  const c0 = pg.ctx, c = mao(c0, 21, { tremor: 0.07, pressao: 0.3 }), r = rng((ed.semente || 1) * 7 + 3), X = 7.2, L = W - 14.4, o = { f: SE, t: 2.7 };
  c0.save(); c0.translate(W / 2, H / 2); c0.rotate(-0.008); c0.translate(-W / 2, -H / 2);
  ret(c, X, 7.4, L, 22.2, { s: '#000', lw: 0.32 }); dat(c0, r, 'PROVA DE VERSÁTIL', W / 2, 12.0, { f: SE, t: 3.9, a: 'c' });
  const campoL = (s, x, y, x1, v, tv = 5.0) => { const fim = dat(c0, r, s, x, y, o); lin(c0, fim + 0.6, y + 0.7, x1, y + 0.7, 0.14, [0.35, 0.45]); if (v) T(c0, v, fim + 2.0, y + 0.2, { f: MARC, t: tv }); };
  campoL('Aluno:', X + 2, 18.4, X + L - 2, ''); campoL('Professor:', X + 2, 23.2, X + 40, 'flávio XL'); campoL('Nota:', X + 41.4, 23.2, X + L - 2, ''); campoL('Data:', X + 2, 27.8, X + 27, '24/06/22'); campoL('Turma:', X + 29, 27.8, X + L - 2, 'Zona Norte', 4.3);
  // questão única: título aberto na régua de normógrafo
  const oT = { f: 'Big Shoulders Display', w: 800 }, tt = 10 * (L - 0.6) / larg(c0, 'VERSÁTIL', { ...oT, t: 10 }), cap = capH(c0, { ...oT, t: tt }), yT = 34.6 + cap; T(c0, 'VERSÁTIL', X, yT, { ...oT, t: tt });
  let y = yT + 6.4; dat(c0, r, '1) Marque com um X a alternativa', X, y, o); dat(c0, r, 'correta. Versátil é:', X + 4.0, y + 4.0, o); y += 9.8;
  const alt = [...FAIXAS.map((f) => f.t.replace(/^Intro \((.*)\)$/, '$1')), 'todas as anteriores'];
  alt.forEach((s, i) => { const yy = y + i * 5.0, ul = i === alt.length - 1; dat(c0, r, `(   ) ${'abcdef'[i]}. ${s}`, X + 1, yy, o); if (ul) { const xm = X + 1 + 2 * larg(c0, 'n', o) + larg(c0, 'n', o) / 2; traca(c, [[xm - 1.7, yy - 2.6], [xm + 1.6, yy + 0.7]], 0.55); traca(c, [[xm + 1.9, yy - 2.9], [xm - 1.8, yy + 0.8]], 0.55); } });
  falhas(c0, r, X, 7, L, 85, 330); c0.restore();
  dat(c0, r, 'flávio XL', X, 98.0, { f: SE, t: 3.4 }); T(c0, FORMATO + ' · 2022', X + L, 98.0, { f: SE, t: 2.0, a: 'r' });
}
// caça-palavras: esconde as palavras (horizontal, vertical e diagonal) numa grade e preenche o resto só com letras do próprio repertório
export function cacaPalavras(pals, cols, rows, semente = 1) {
  const r = rng(semente), g = Array.from({ length: rows }, () => Array(cols).fill('')), postas = [], D = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (const p of [...pals].sort((a, b) => b.length - a.length)) for (let t = 0; t < 900; t++) { const [dx, dy] = D[Math.floor(r() * 4)], n = p.length, x = Math.floor(r() * cols), y = Math.floor(r() * rows), fx = x + dx * (n - 1), fy = y + dy * (n - 1); if (fx < 0 || fx >= cols || fy < 0 || fy >= rows) continue; if ([...p].every((ch, i) => { const q = g[y + dy * i][x + dx * i]; return !q || q === ch; })) { [...p].forEach((ch, i) => { g[y + dy * i][x + dx * i] = ch; }); postas.push({ p, x, y, dx, dy, n }); break; } }
  const saco = pals.join(''); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (!g[y][x]) g[y][x] = saco[Math.floor(r() * saco.length)];
  return { g, postas };
}
// palavra que não queremos ver nascer do acaso no meio das letras sorteadas
const EVITA = ['PENIS', 'VAGINA', 'PUTA', 'PUTO', 'VIADO', 'BICHA', 'CORNO', 'MACACO', 'MERDA', 'BOSTA', 'OTARI', 'BURRO', 'PIROCA', 'ROLA', 'XOTA', 'BUCETA', 'CARALH', 'PORRA', 'FODA', 'RABO', 'PICA', 'CUZAO', 'NAZI', 'ESTUPR', 'SUICID', 'TETA', 'BUNDA', 'PINTO'], semMarca = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const limpo = (g, pals) => { const FX = new RegExp(EVITA.filter((f) => !pals.some((p) => semMarca(p).includes(f) || [...semMarca(p)].reverse().join('').includes(f))).join('|')); const R = g.length, C = g[0].length, ls = []; for (let y = 0; y < R; y++) ls.push(g[y].join('')); for (let x = 0; x < C; x++) ls.push(g.map((l) => l[x]).join('')); for (let k = -R; k < C; k++) { let a = '', b = ''; for (let y = 0; y < R; y++) { if (g[y][k + y]) a += g[y][k + y]; if (g[R - 1 - y] && g[R - 1 - y][k + y]) b += g[R - 1 - y][k + y]; } ls.push(a, b); } return ls.every((l) => { const n = semMarca(l); return !FX.test(n) && !FX.test([...n].reverse().join('')); }); };
// Prova de completar: as duas palavras mais compridas de cada frase do pôster ficam escondidas no quadro e viram lacuna embaixo.
// Sem letra no acervo, o quadro usa as palavras dos títulos (como no estudo).
export function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c0 = pg.ctx, c = mao(c0, 9, { tremor: 0.12, pressao: 0.3 }), r = rng(4), so = (w) => w.toUpperCase().replace(/[^A-ZÀ-Ü]/g, ''), fr = (POSTER.ordem || []).slice(0, 4), usadas = new Set(), esc = fr.map((f) => f.split(' ').map(so).filter((w) => w.length >= 4 && w.length <= 12).sort((a, b) => b.length - a.length).filter((w) => !usadas.has(w)).slice(0, 2).map((w) => { usadas.add(w); return w; }));
  const pals = fr.length ? ['VERSÁTIL', ...usadas] : (OBRA && OBRA.caca) || ['VERSÁTIL', 'PROFESSOR', 'VIDA', 'TROCA', 'CHASSI', 'LOBO', 'MEIAIDADE', 'LOOPS', 'LETRAS', 'ENGENHARIA'], cols = 24, rows = 12, u = 11.2, X = (297 - cols * u) / 2, Y = 30; let sem = 5, q0 = cacaPalavras(pals, cols, rows, sem); while ((q0.postas.length < pals.length || !limpo(q0.g, pals)) && sem < 400) q0 = cacaPalavras(pals, cols, rows, ++sem); const { g, postas } = q0;
  dat(c0, r, fr.length ? '1) Complete os versos com as palavras escondidas no quadro.' : 'Encontre no quadro as palavras de VERSÁTIL', X, 18, { f: SE, t: 6.4 }); lin(c0, X, 23, X + cols * u, 23, 0.5);
  g.forEach((l, j) => l.forEach((ch, i) => T(c0, ch, X + (i + 0.5) * u, Y + (j + 0.5) * u + 2.9, { f: SE, t: 9.2, a: 'c', rot: (r() - 0.5) * 0.05 })));
  postas.filter((p) => (fr.length ? p.p === 'VERSÁTIL' : ['VERSÁTIL', 'TROCA', 'LOBO'].includes(p.p))).forEach(({ x, y, dx, dy, n }) => {   // laço de caneta: cápsula em volta da palavra, que passa do ponto ao fechar
    const a = Math.atan2(dy, dx), x0 = X + (x + 0.5) * u, y0 = Y + (y + 0.5) * u, x1 = x0 + dx * (n - 1) * u, y1 = y0 + dy * (n - 1) * u, q = u * 0.53, pts = []; for (let k = 0; k <= 18; k++) { const t = a + Math.PI / 2 + Math.PI * k / 18; pts.push([x0 + q * 1.06 * Math.cos(t), y0 + q * Math.sin(t)]); } for (let k = 0; k <= 18; k++) { const t = a - Math.PI / 2 + Math.PI * k / 18; pts.push([x1 + q * Math.cos(t), y1 + q * 1.04 * Math.sin(t)]); } pts.push([pts[0][0] + 1.6 * Math.cos(a + 2.6), pts[0][1] + 1.6 * Math.sin(a + 2.6)]); traca(c, pts, 0.9); });
  falhas(c0, r, X, 11, cols * u, 160, 520); lin(c0, X, 168.6, X + cols * u, 168.6, 0.5);
  if (fr.length) {   // quatro versos com lacuna, cada traço do tamanho da palavra; gabarito de cabeça para baixo
    const o = { f: SE, t: 5.4 }, larguras = fr.map((f, k) => f.split(' ').reduce((w, p) => w + (esc[k].includes(so(p)) ? so(p).length * 3.4 : larg(c0, p, o)) + 2.6, 0)), k0 = Math.min(1, (cols * u / 2 - 12) / Math.max(...larguras)), oo = { ...o, t: o.t * k0 };
    fr.forEach((f, k) => { let x = X + (k % 2) * cols * u / 2; const y = 180 + Math.floor(k / 2) * 12.4; T(c0, 'abcd'[k] + ')', x, y, { f: SE, t: 5.0 }); x += 8; f.split(' ').forEach((p) => { if (esc[k].includes(so(p))) { const n = so(p).length, w = n * 3.4 * k0; for (let i = 0; i < n; i++) lin(c0, x + (i + 0.12) * w / n, y + 0.6, x + (i + 0.88) * w / n, y + 0.6, 0.4); x += w; } else { T(c0, p, x, y, oo); x += larg(c0, p, oo); } x += 2.6 * k0; }); });
    c0.save(); c0.translate(X + cols * u, 203.4); c0.rotate(Math.PI); T(c0, 'gabarito: ' + esc.map((e, k) => 'abcd'[k] + ') ' + fr[k].split(' ').map(so).filter((w) => e.includes(w)).join(', ').toLowerCase()).join('  '), 0, 0, { f: SE, t: 2.7 }); c0.restore(); T(c0, 'VERSÁTIL · flávio XL · 2022', X, 205.4, { f: SE, t: 3.6 });
  } else { pals.forEach((p, i) => { const s = p === 'MEIAIDADE' ? 'MEIA IDADE' : p; T(c0, s, X + (i % 5) * cols * u / 5, 180 + Math.floor(i / 5) * 8.2, { f: SE, t: 5.6 }); }); T(c0, 'flávio XL · 2022', X + cols * u, 201.6, { f: SE, t: 4.2, a: 'r' }); }
  return pg;
}

// ───────────────────────── páginas 2 a 8 ─────────────────────────
// Folha rodada na escola: tudo batido à máquina, título aberto no normógrafo, moldura de sinais e o grampo desenhado na dobra.
const MI = 9.2, CW = LARG - 2 * MI, BS = 'Big Shoulders Display', NC = 1.36;   // NC = passo de um sinal da máquina no corpo 2,4
const sinais = (c, r, ch, x, y, w, t = 2.4, passo = NC) => { const n = Math.max(2, Math.round(w / passo)); for (let i = 0; i <= n; i++) T(c, ch, x + w * i / n, y + (r() - 0.5) * 0.12, { f: SE, t, a: 'c', rot: (r() - 0.5) * 0.05 }); };
function moldaSinais(c, x, y, w, h, s) {   // moldura de datilógrafo: + nos cantos, - deitado e ! em pé
  const r = rng(s); sinais(c, r, '-', x + NC, y + 0.75, w - 2 * NC); sinais(c, r, '-', x + NC, y + h + 0.75, w - 2 * NC); const n = Math.round(h / 2.1); for (const X of [x, x + w]) { for (let i = 1; i < n; i++) T(c, '!', X, y + h * i / n + 0.8, { f: SE, t: 2.2, a: 'c', rot: (r() - 0.5) * 0.05 }); for (const Y of [y, y + h]) T(c, '+', X, Y + 0.85, { f: SE, t: 2.5, a: 'c' }); }
}
const duas = (c, s, x, y, o) => { T(c, s, x, y, o); T(c, s, x + 0.17, y + 0.04, o); };   // batido duas vezes
const S = {
  MI, bot: 93.4, indNum: 5.0, numW: 3.8, wRef: 19.0, titF: { f: BS, w: 800 }, cx: (s) => s.toUpperCase(), hImg: { p3: 14, p4: 16 }, nameT6: 3.3, dyInfo6: 4.6, pitMax6: 6.4, gx6: 33, qJogos: 15.4, dyJogos: 21.2,
  fonts: { corpo: SE, corpoW: 400, mono: SE, sel: SE, selW: 400, entre: 1.24 },
  nomes: { p2: 'LEITURA', p3: 'EXPLIQUE COM SUAS PALAVRAS', p4: 'REPITA EM VOZ ALTA', p5: 'BIBLIOGRAFIA', p6: 'CHAMADA', p6t: ['LISTA DE PRESENÇA'], p7: 'RECREIO', p7t: 'OITO JOGOS + ENTRADA', p8: 'BILHETE', p8t: 'CAIXA ESCOLAR' },
  cab(pg, n, nome) {
    const c = pg.ctx, r = rng(n * 19 + 3), o = { f: SE, t: 2.0 }; dat(c, r, 'Apostila de VERSÁTIL', MI, 8.4, o); T(c, 'fl. ' + n, LARG - MI, 8.4, { ...o, a: 'r' }); sinais(c, r, '=', 0.4, 11.0, LARG - 0.8);
    const t = Math.min(3.9, 3.9 * CW / larg(c, nome, { f: SE, t: 3.9 })); duas(c, nome, MI, 15.8, { f: SE, t }); const xg = lombadaDireita(n) ? LARG - 0.42 : 0.42; for (const y of [26, 70]) { lin(c, xg, y, xg, y + 11, 0.62); for (const q of [y, y + 11]) circ(c, xg, q, 0.42, { f: '#000' }); }   // grampo na dobra
    return 19.4;
  },
  tit: (c, s, y, o = {}) => titulo(c, s.toUpperCase(), MI, y, (o.w_ || CW) - 0.2, { f: BS, w: 800 }, (o.tmax || 10) * 1.12, duas),
  regua(c, y) { sinais(c, rng(Math.round(y * 11)), '-', MI + 0.4, y + 0.75, CW - 0.8); },
  num(c, x, y, n, s = 2.5) { duas(c, typeof n === 'number' ? n + ')' : '*', x, y + s * 0.8, { f: SE, t: s * 1.02 }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx, L = { trat: 'limiar', nivel: 0.46, suave: 0.1, contraste: 1.2 }; if (o.disco) { gravura(pg, id, x, y, w, h, { ...L, foco: [0.5, 0.5], mask: 'circ' }); const r = rng(5); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; T(c, 'o', x + w / 2 + (w / 2) * Math.cos(a), y + h / 2 + (h / 2) * Math.sin(a) + 0.6, { f: SE, t: 1.9, a: 'c', rot: (r() - 0.5) * 0.4 }); } return; }
    gravura(pg, id, x + 0.9, y + 0.9, w - 1.8, h - 1.8, { ...L, foco: o.foco, zoom: o.zoom }); moldaSinais(c, x + 0.2, y, w - 0.4, h, Math.round(x + y * 3 + w));
  },
  quadro(c, x, y, w, h) { moldaSinais(c, x + 0.3, y, w - 0.6, h, 77); },
  barra(c, x, y, w, h, n) { const cw = w / 16, r = rng(n * 3 + 1); for (let i = 0; i < 16; i++) (i < n ? duas : T)(c, i < n ? 'X' : 'o', x + (i + 0.5) * cw - 0.75, y + 2.0 + (r() - 0.5) * 0.16, { f: SE, t: 2.7 }); },
  chave(c, x, y, w, h, fim) {   // recorte de bilhete para casa
    sinais(c, rng(3), '- ', x + 0.4, y + 1.0, w - 0.8, 2.2, 2.2); T(c, 'destaque aqui', x + w / 2, y + 0.9, { f: SE, t: 1.7, a: 'c', ct: { w: 1.6, c: '#fff' } }); T(c, 'destaque aqui', x + w / 2, y + 0.9, { f: SE, t: 1.7, a: 'c' });
    T(c, 'Senhores responsáveis, a chave pix (celular) é:', x, y + 4.0, { f: SE, t: Math.min(2.2, 10 * w / larg(c, 'Senhores responsáveis, a chave pix (celular) é:', { f: SE, t: 10 })) }); duas(c, FONE, x, y + 10.2, { f: BS, w: 800, t: Math.min(6.5, 10 * w * 0.74 / larg(c, FONE, { f: BS, w: 800, t: 10 })) }); T(c, 'visto', x + w, y + 10.6, { f: SE, t: 1.6, a: 'r' }); lin(c, x + w * 0.78, y + 8.6, x + w, y + 8.6, 0.2, [0.4, 0.4]); T(c, 'flávio XL', x + w * 0.89, y + 8.2, { f: MARC, t: 4.4, a: 'c' });
    P(c, fim, x, y + 12.6, w, { f: SE, t: 1.55, ent: 1.14 });
  },
  rodape(pg, id, y) { creditoEm(pg.ctx, id, MI, y || 98.0, CW, { f: SE }, 1.6); },
  faixa(c, x, y, w, h, f) { const n = 6, q = 3.3, x0 = x + w - n * q; for (let i = 0; i < n; i++) ret(c, x0 + i * q, y + 0.1, q, q, { s: '#000', lw: 0.18 }); T(c, 'P', x0 + q / 2, y + 2.9, { f: MARC, t: 4.6, a: 'c' }); void f; void h; },
  legenda6: 'marque um P a cada vez que ouvir a faixa inteira',
};
export default estetica('mimeografo', 'Mimeógrafo', { S, capa, poster, fim: (ed, pg, n) => { if (n >= 2 && n <= 5) falhas(pg.ctx, rng((ed.semente || 1) * 3 + n), 6, 18, LARG - 12, 78, 190); } });
