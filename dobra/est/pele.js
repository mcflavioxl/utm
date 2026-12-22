// Base das estéticas exclusivas da coleção retroativa: medidas, título que cabe na largura, crédito e a montagem das oito páginas.
// Convenção do livreto: página par abre à esquerda (lombada à direita, x = W); ímpar, à direita (lombada à esquerda, x = 0).
import { pagina, T, larg, capH, descH, credito, PAG } from '../motor/base.js';
import { paginas } from './kit.js';
import { PIX, SEM_PRESSAO } from '../dados/fixos.js';
export const W = PAG.W, H = PAG.H, FONE = PIX.chave;
export { PIX, SEM_PRESSAO };
export const lombadaDireita = (n) => n % 2 === 0;
// título de uma linha no corpo que couber (tmax em mm); devolve { t, cap, yb }
export function titulo(c, s, x, ytop, w, f, tmax = 10, desenha) {
  const t = Math.min(tmax, 10 * w / larg(c, s, { ...f, t: 10 })), cap = capH(c, { ...f, t }); (desenha || T)(c, s, x, ytop + cap, { ...f, t }); return { t, cap, yb: ytop + cap + Math.max(0, descH(c, s, { ...f, t }) - 0.7) };   // cedilha e perna do Q empurram o que vem embaixo
}
export function creditoEm(c, id, x, y, w, f, t = 1.4, a = 'c') { const s = credito(id); T(c, s, a === 'c' ? x + w / 2 : a === 'r' ? x + w : x, y, { ...f, t: Math.min(t, w / larg(c, s, { ...f, t: 1 })), a }); }
// fecha a lateral do desenho quando o anel de emblemas está ligado (fio, água e rua não terminam no nada)
export function fechaLados(pg, lw = 0.4) { if (!pg.esc) return; const c = pg.ctx; for (const x of [0.2, 296.8]) { c.save(); c.strokeStyle = '#000'; c.lineWidth = lw; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 210); c.stroke(); c.restore(); } }
// monta o módulo da estética: capa e pôster próprios, páginas 2 a 8 pelo kit; fim(ed, pg, n) roda depois de cada página.
// puro = composição fechada: o preenchimento automático (motor/enche.js) não mexe na capa nem no pôster destas estéticas, só nas páginas 2 a 8
export function estetica(id, nome, { S, capa, poster, fim }) {
  const K = paginas(S);
  return { id, nome, desenha(ed, pxmm) { ed = { ...ed, _pxmm: pxmm }; const pgs = {}; for (let n = 1; n <= 8; n++) { pgs[n] = pagina(pxmm); (n === 1 ? capa : K['p' + n])(ed, pgs[n]); if (fim) fim(ed, pgs[n], n); } pgs[1].puro = true; const pt = poster(ed); pt.puro = true; return { pgs, poster: pt }; } };
}
