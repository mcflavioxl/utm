// DOBRA.EXE · bloco "FAÇA SEU CARTAZ": miniatura da gravura + QR para a FUNDIÇÃO.EXE + texto curto.
// Cada estética desenha a moldura (quadro) e a miniatura (imagem) do seu jeito; aqui só fica a geometria e o texto.
// Os fatos do texto vêm do README do repositório utm: o app junta uma frase e gravuras em domínio público, em dez estéticas,
// e entrega PNG 300 dpi e PDF, A4 ou A3, em cor e em P&B.
import { T, larg, capH, qr, lin, quebra, vao } from './base.js';
import { urlJogo } from '../dados/fixos.js';
import { CARTAZ } from '../dados/fixos.js';

export const URL_CARTAZ_CURTA = 'mcflavioxl.github.io/utm/fundicao';
const CORPOS = [
  ['Junte uma frase e gravuras em', 'domínio público, em dez estéticas.', 'Sai em PNG ou PDF, A4 ou A3,', 'em cor ou P&B.'],
  ['Uma frase, gravuras de domínio', 'público, dez estéticas. PNG ou PDF,', 'A4 ou A3, em cor ou P&B.'],
  ['frase + gravuras', 'dez estéticas', 'PNG ou PDF · A4 ou A3'],
  ['frase + gravuras', 'dez estéticas'],
];

// est: { tit:{f,w,i,caps,sp,tmax}, corpo:{f,w,i}, mono, quadro(c,x,y,w,h), imagem?(x,y,w,h), legenda?: texto do crédito da miniatura,
//        cap?:{f,w,i}, pad?, lado?, qz? }. Com `legenda`, uma faixa de crédito fecha o bloco por baixo (dentro da moldura).
export function blocoCartaz(pg, est, ed, x, y, w, h) {
  if (ed.cartaz === false) return { x, y, w, h, omitido: true };   // opção "sem Faça seu cartaz": nada é desenhado; o enchimento ocupa o espaço
  const c = pg.ctx, pad = est.pad ?? 1.2, qz = est.qz ?? 1.4, ti = est.tit, co = est.corpo, mono = { f: est.mono, w: 500 };
  est.quadro(c, x, y, w, h);
  // faixa do crédito (uma linha; se não couber a 1,15 mm, duas linhas)
  let hcap = 0, capL = null, capO = null;
  const lado0 = est.lado ?? 15.8, ihN = h - 2 * pad - (est.legenda ? 3.3 + (est.pe || 0) : 0), wiN = Math.min(est.imgW ?? 14.5, ihN * 0.66);
  const temImg = !!est.imagem && w - 2 * pad - wiN - 1.6 - (lado0 + 2 * qz) - 2.0 >= (est.minTexto ?? 19.5);
  if (est.legenda && temImg) {
    const cf = est.cap || { f: est.mono, w: 400 }, maxw = w - 2 * pad - 0.6; let t = Math.min(1.5, maxw / larg(c, est.legenda, { ...cf, t: 1 }));
    if (t >= 1.15) { capL = [est.legenda]; capO = { ...cf, t }; } else { capO = { ...cf, t: 1.2 }; capL = quebra(c, est.legenda, maxw, capO).slice(0, 2); }
    hcap = capL.length * capO.t * 1.25 + 1.4 + (est.pe || 0);   // pe: quanto a moldura entra por baixo (Carta)
    lin(c, x + pad, y + h - hcap, x + w - pad, y + h - hcap, 0.12);
    capL.forEach((l, i) => T(c, l, x + pad + 0.3, y + h - hcap + 0.5 + capO.t * 0.95 + i * capO.t * 1.25, capO));
  }
  const hm = h - hcap, ih = hm - 2 * pad;
  let cx = x + pad;
  const lado = Math.min(est.lado ?? 15.8, ih - 2 * qz + 0.2);
  // miniatura (só se sobrar uma coluna de texto razoável)
  if (temImg) { const wi = Math.min(est.imgW ?? 14.5, ih * 0.66); est.imagem(cx, y + pad, wi, ih); cx += wi + 1.6; }
  qr(pg, urlJogo(CARTAZ, ed.versao), cx + qz, y + (hm - lado) / 2, lado, { qz });
  cx += lado + 2 * qz + 2.0;
  const tw = x + w - pad - cx - 0.4;
  // título e corpo: tenta o título maior primeiro e, para cada tamanho, a variante de corpo mais rica que cabe na altura
  const tt = ti.caps ? 'FAÇA SEU CARTAZ' : 'Faça seu cartaz', dois = ti.caps ? ['FAÇA SEU', 'CARTAZ'] : ['Faça seu', 'cartaz'], tmax = ti.tmax ?? 5.2;
  const w1 = larg(c, tt, { ...ti, t: 1 }), w2 = Math.max(...dois.map((l) => larg(c, l, { ...ti, t: 1 })));
  const t2 = Math.min(tmax, tw / w2), t1 = Math.min(tmax, tw / w1), cand = [{ ls: dois, t: t2 }];
  if (t1 >= 0.6 * tmax) cand.push({ ls: [tt], t: t1 });
  cand.push({ ls: dois, t: t2 * 0.85 }, { ls: dois, t: t2 * 0.72 }, { ls: dois, t: t2 * 0.6 });
  let ach = null;
  for (const tc of cand) {
    const hTi = tc.ls.length * tc.t * 1.1;
    for (const ls of CORPOS) {
      const mw = Math.max(...ls.map((l) => larg(c, l, { ...co, t: 1 }))), t = Math.min(2.7, tw / mw), hh = hTi + 1.5 + ls.length * t * 1.3 + 1.2 + 2.2;
      if (t >= 2.05 && hh <= ih + 0.3) { ach = { tc, hTi, ls, t, hh }; break; }
    }
    if (ach) break;
  }
  if (!ach) { const tc = cand[cand.length - 1], ls = CORPOS[3], mw = Math.max(...ls.map((l) => larg(c, l, { ...co, t: 1 }))), t = Math.min(2.2, tw / mw), hTi = tc.ls.length * tc.t * 1.1; ach = { tc, hTi, ls, t, hh: hTi + 1.5 + ls.length * t * 1.3 + 3.4 }; }
  const tit = { ...ti, t: ach.tc.t }, lt = ach.tc.ls, tTi = ach.tc.t, corpo = { ls: ach.ls, t: ach.t }, hTi = ach.hTi;
  const cpT = capH(c, tit), passo = lt.length > 1 ? cpT + vao(c, { s: lt[0], o: tit }, { s: lt[1], o: tit }, tTi * 1.1 - cpT, 0.3) : 0, sobe = lt.length > 1 ? (passo - tTi * 1.1) / 2 : 0;   // a cedilha não encosta na linha de baixo
  // centro óptico: do alto das maiúsculas do título à linha de base do nome do app, a mesma folga em cima e embaixo
  const altoV = sobe + hTi + 1.5 + corpo.t + (corpo.ls.length - 1) * corpo.t * 1.3 + 3.0, y0 = y + (hm - altoV) / 2 + sobe;
  lt.forEach((l, i) => T(c, l, cx, y0 + cpT - sobe + i * passo, tit));
  let yb = y0 + hTi + 1.5 + corpo.t;
  corpo.ls.forEach((l, i) => T(c, l, cx, yb + i * corpo.t * 1.3, { ...co, t: corpo.t }));
  yb += (corpo.ls.length - 1) * corpo.t * 1.3 + 2.4;
  const nome = CARTAZ.app, tn = Math.min(1.9, tw / larg(c, nome, { ...mono, t: 1 }));
  T(c, nome, cx, yb + 0.6, { ...mono, w: 700, t: tn });
  pg.temCartaz = true;
  return { x, y, w, h };
}
