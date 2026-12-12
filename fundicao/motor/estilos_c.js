// Estética 11: Neon (cyberpunk). Funciona em qualquer paleta; nas paletas de luz vira neon de verdade.
// Estética 12: Fotograma (cópia de contato). Feita para a cianotipia, mas funciona em qualquer paleta.
import * as T from './tipo.js';
import * as R from './tratamentos.js';
import * as C from './comum.js';
import { blocoEm } from './estilos_a.js';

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
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const A = cx.artes[0];
    const x0 = MARG + 4, w = W - 2 * MARG - 8;
    // o verso assenta na base e decide quanto sobra para o holograma e a grade
    const k = r.chance(0.6) ? 'anton' : 'bsd';
    const b = blocoEm(cx.linhas, k, { x: x0, w, base: ROD_Y - 7, hmax: ev(72), modo: 'igual', vao: 0.08, alinha: r.chance(0.5) ? 'esq' : 'centro', corpoMax: 64 });
    const hy0 = CAMPO.y + 10;
    const gradeH = ev(r.entre(30, 42));
    const hh = Math.max(ev(70), b.y0 - 8 - gradeH - hy0);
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

// ============ 12. FOTOGRAMA ============
// Como nas cianotipias de Anna Atkins: o bicho, a planta ou o instrumento pousa no papel e bloqueia a luz.
// O corpo deixa passar um pouco (sai claro no azul), as linhas bloqueiam tudo, e a luz que vaza pela borda
// faz um halo na tinta de destaque. Cada amostra ganha uma etiqueta.
export const fotograma = {
  id: 'fotograma', nome: 'Fotograma', desc: 'cópia de contato: bichos, plantas e instrumentos pousados no papel, com etiqueta',
  papeis: [
    { tipos: ['micro', 'instrumento', 'flor', 'diagrama'], fundo: 'claro', solta: true },
    { tipos: ['micro', 'instrumento', 'flor', 'diagrama'], fundo: 'claro', solta: true, opcional: true, pula: 0.3 },
    { tipos: ['micro', 'instrumento', 'flor', 'diagrama'], fundo: 'claro', solta: true, opcional: true, pula: 0.5 },
  ],
  desenha(cx) {
    const { W, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx;
    const artes = cx.artes.filter(Boolean);
    // o verso: em cima ou embaixo, em tipo de madeira ou condensado
    const vTopo = r.chance(0.4);
    const k = r.chance(0.6) ? 'anton' : 'bsd';
    const hV = ev(r.entre(54, 74));
    const b = vTopo
      ? blocoEm(cx.linhas, k, { topo: CAMPO.y + 2, hmax: hV, modo: 'igual', vao: 0.1, corpoMax: 58 })
      : blocoEm(cx.linhas, k, { base: ROD_Y - 6, hmax: hV, modo: 'igual', vao: 0.1, corpoMax: 58 });
    // a prensa de contato: área das amostras
    const ax = CAMPO.x + 2, aw = CAMPO.w - 4;
    const ay = vTopo ? b.y1 + 10 : CAMPO.y + 4;
    const ah = (vTopo ? CAMPO.y + CAMPO.h - 2 : b.y0 - 10) - ay;
    const n = artes.length, troca = r.chance(0.5);
    let caixas;
    if (n === 1) caixas = [[ax + aw * 0.06, ay, aw * 0.88, ah - 7]];
    else if (n === 2) {
      const lado = aw > ah * 1.15;   // área larga: lado a lado; senão, na diagonal
      caixas = lado ? [[ax, ay, aw * 0.52, ah - 7], [ax + aw * 0.48, ay, aw * 0.52, ah - 7]]
        : [[ax, ay, aw * 0.64, ah * 0.6], [ax + aw * 0.36, ay + ah * 0.4, aw * 0.64, ah * 0.6 - 7]];
    } else {
      const g = aw * 0.58;
      caixas = [[ax, ay, g, ah - 7], [ax + g, ay, aw - g, ah * 0.5 - 6], [ax + g, ay + ah * 0.5, aw - g, ah * 0.5 - 7]];
    }
    if (troca) caixas = caixas.map(([x, y, w, h]) => [ax + aw - (x - ax) - w, y, w, h]);
    // moldura fina da prensa (às vezes)
    if (r.chance(0.5)) f.vetor({ cor: 'K', rets: [[ax - 2, ay - 3, aw + 4, 0.3], [ax - 2, ay + ah, aw + 4, 0.3], [ax - 2, ay - 3, 0.3, ah + 3.3], [ax + aw + 1.7, ay - 3, 0.3, ah + 3.3]] });
    const halo = cx.pb ? 'nada' : 'textura';
    const etiquetas = [];
    artes.forEach((A, i) => {
      const [x, y, w, h] = caixas[i];
      const giro = r.entre(-10, 10);
      const reg = f.imagem(A.img, [x, y, w, h], { ...C.enquadra(A.meta, r.entre(0.86, 0.96)), giro, espelho: r.chance(0.3) });
      const d = C.tomDaArte(reg, A.meta, { gama: 0.9 });
      const corpo = C.silhueta(cx, d, { raio: 0.55, limiar: 0.22 });
      const linhas = R.curva(d, (v) => (v - 0.32) * 2.4);
      const forte = r.entre(0.5, 0.66);
      // a luz que vaza pela borda (halo) vai para a tinta de destaque, um pouco deslocada
      const borda = R.curva(R.desfoca(corpo, 1.6 * f.pxmm), (v) => v * 0.8);
      f.aplica('M', borda, { pb: halo });
      f.apaga(corpo, ['M']);
      // na cianotipia o corpo sai liso (luz atravessando); nas tintas, em grão de riso
      const liso = cx.paleta && cx.paleta.ciano && !cx.pb;
      const meio = liso ? R.curva(corpo, (v) => v * forte) : R.grao(R.curva(corpo, (v) => v * forte), f, { tam: 0.12, ganho: 1.05, semente: 40 + i });
      f.aplica('K', R.curva(meio, (v, j) => Math.max(v, linhas.a[j])));
      // caixa real da amostra, para a etiqueta encostar nela
      let y1 = -1, x0 = Infinity, x1 = -1;
      for (let jj = 0; jj < corpo.h; jj += 2) for (let ii = 0; ii < corpo.w; ii += 2) if (corpo.a[jj * corpo.w + ii] > 0.5) { if (jj > y1) y1 = jj; if (ii < x0) x0 = ii; if (ii > x1) x1 = ii; }
      if (y1 < 0) return;
      const yb = (corpo.y0 + y1) / f.pxmm, xm = (corpo.x0 + (x0 + x1) / 2) / f.pxmm;
      const tit = T.caixaAlta(A.meta.titulo || A.meta.obra || '');
      if (tit) etiquetas.push({ txt: `FIG. ${i + 1} — ${tit}`, x: xm, y: Math.min(y + h + 5, yb + 4.6), xMin: x, xMax: x + w });
    });
    // etiquetas: fundo limpo para ler bem em qualquer paleta
    for (const e of etiquetas) {
      let tam = 2.5, lw = T.largura(e.txt, 'mono', tam, 0.04);
      const maxW = Math.max(40, e.xMax - e.xMin);
      if (lw > maxW) { tam *= maxW / lw; lw = maxW; }
      const ex = Math.max(MARG + 1, Math.min(W - MARG - 1 - lw, e.x - lw / 2));
      const cs = T.cmds(e.txt, 'mono', tam, ex, e.y, { track: 0.04 });
      f.apaga(f.mascaraCmds(cs, 1.2, 1.4));
      f.vetor({ cor: 'K', cmds: cs });
    }
    C.pintaVerso(cx, b, { cor: 'K', copia: 'M', desloca: [r.entre(1.1, 1.7), r.entre(0.8, 1.3)], apagaFundo: 2 });
    C.topo(cx, { ...cx.cab, fonte: 'mono' }); C.rodape(cx, { fonte: 'mono' });
  },
};
