// Estética 11: Neon (cyberpunk). Funciona em qualquer paleta; nas paletas de luz vira neon de verdade.
import * as T from './tipo.js';
import * as R from './tratamentos.js';
import * as C from './comum.js';
import { blocoEm } from './estilos_a.js';

const { W, MARG, CAMPO, ROD_Y } = C;
const linhaTinta = (cx) => (cx.pb ? 'K' : 'M');

// cantos de HUD: quatro "L" em volta de uma caixa
function cantos(x, y, w, h, braco = 9, e = 0.6) {
  return [
    [x, y, braco, e], [x, y, e, braco],
    [x + w - braco, y, braco, e], [x + w - e, y, e, braco],
    [x, y + h - e, braco, e], [x, y + h - braco, e, braco],
    [x + w - braco, y + h - e, braco, e], [x + w - e, y + h - braco, e, braco],
  ];
}

export const neon = {
  id: 'neon', nome: 'Neon', desc: 'cyberpunk: a gravura vira holograma em varredura sobre uma grade em perspectiva',
  papeis: [{ tipos: ['figura', 'multidao', 'vulcao', 'micro', 'instrumento', 'ruina', 'paisagem', 'ceu'], grande: true }],
  desenha(cx) {
    const { f, r } = cx; const A = cx.artes[0];
    const x0 = MARG + 4, w = W - 2 * MARG - 8;
    // o verso assenta na base e decide quanto sobra para o holograma e a grade
    const k = r.chance(0.6) ? 'anton' : 'bsd';
    const b = blocoEm(cx.linhas, k, { x: x0, w, base: ROD_Y - 7, hmax: 72, modo: 'igual', vao: 0.08, alinha: r.chance(0.5) ? 'esq' : 'centro', corpoMax: 64 });
    const hy0 = CAMPO.y + 10;
    const gradeH = r.entre(30, 42);
    const hh = Math.max(70, b.y0 - 8 - gradeH - hy0);
    const caixaH = [x0, hy0, w, hh];
    // holograma: gravura em linhas horizontais, com faixas fora do lugar
    const reg = f.imagem(A.img, caixaH, C.enquadra(A.meta, r.entre(1, 1.25)));
    let d = C.tomDaArte(reg, A.meta, { gama: 0.85 });
    d = R.multiplica(d, C.gradiente(cx, caixaH, [x0, hy0], [x0, hy0 + hh], [[0, 1], [0.72, 1], [1, 0.12]]));
    const faixas = []; let y = hy0;
    while (y < hy0 + hh) { const h = r.entre(2, 14); faixas.push({ y0: y, y1: y + h, dx: r.chance(0.25) ? r.entre(-5, 5) : 0 }); y += h; }
    f.aplica('K', R.linhas(R.deslocaFaixas(d, f, faixas), f, { lpi: r.entre(36, 46), ang: 90, ganho: 1.18 }));
    const desvio = r.sinal() * r.entre(1.6, 3);
    f.aplica('M', R.grao(R.curva(R.deslocaFaixas(d, f, faixas.map((fx) => ({ ...fx, dx: fx.dx + desvio }))), (v) => v * 0.7), f, { tam: 0.12, semente: 31 }), { pb: 'nada' });
    f.vetor({ cor: 'K', rets: cantos(x0 - 3, hy0 - 3, w + 6, hh + 6) });
    const leg = 'HOLOGRAMA · ' + T.caixaAlta(A.meta.titulo || A.meta.obra || '');
    f.vetor({ cor: 'K', cmds: T.cmds(leg.length > 70 ? leg.slice(0, 68) + '…' : leg, 'mono', 2.5, x0, hy0 - 4.6, { track: 0.06 }) });
    // grade em perspectiva (o chão)
    const gy0 = hy0 + hh + 4, gy1 = b.y0 - 6;
    if (gy1 - gy0 > 10) {
      const vx = W / 2 + r.entre(-24, 24);
      const gr = C.destaqueClaro(cx) ? 1.7 : 1;
      const grade = f.mascara([MARG, gy0 - 1, W - 2 * MARG, gy1 - gy0 + 2], (ctx) => {
        ctx.save(); ctx.beginPath(); ctx.rect(MARG, gy0 - 1, W - 2 * MARG, gy1 - gy0 + 2); ctx.clip();
        ctx.lineWidth = 0.5 * gr; ctx.beginPath(); ctx.moveTo(MARG, gy0); ctx.lineTo(W - MARG, gy0); ctx.stroke();
        const n = 8;
        for (let i = 1; i <= n; i++) { const t = (i / n) ** 1.9, yy = gy0 + t * (gy1 - gy0); ctx.lineWidth = (0.22 + 0.4 * t) * gr; ctx.beginPath(); ctx.moveTo(MARG, yy); ctx.lineTo(W - MARG, yy); ctx.stroke(); }
        ctx.lineWidth = 0.32 * gr;
        for (let i = -16; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(vx + i * 0.9, gy0); ctx.lineTo(vx + i * 15, gy1 + 2); ctx.stroke(); }
        ctx.restore();
      });
      f.aplica(linhaTinta(cx), grade, { forca: cx.pb ? 0.8 : 1 });
    }
    // verso com aberração cromática (cópia de destaque deslocada na horizontal)
    C.pintaVerso(cx, b, { cor: 'K', copia: 'M', desloca: [r.sinal() * r.entre(1.4, 2.2), 0], apagaFundo: 1.8 });
    C.topo(cx, { ...cx.cab, fonte: 'mono' }); C.rodape(cx, { fonte: 'mono' });
  },
};
