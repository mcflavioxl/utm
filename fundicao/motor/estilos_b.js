// Estéticas 6–10: Glitch, 8-bit, Micélio, Laudo, Carta celeste
import * as T from './tipo.js';
import * as R from './tratamentos.js';
import * as C from './comum.js';
import { ruido, hash2 } from './semente.js';
import { blocoEm } from './estilos_a.js';

const linhaTinta = (cx) => (cx.pb ? 'K' : 'M');   // traço fino em magma vira preto no P&B (hachura comeria o traço)

// ============ 6. GLITCH ============
export const glitch = {
  id: 'glitch', nome: 'Glitch', desc: 'sinal corrompido: faixas deslocadas, canal magma fora do lugar, linhas de varredura',
  papeis: [{ tipos: ['figura', 'multidao', 'vulcao', 'ruina', 'micro', 'instrumento', 'paisagem'], grande: true, cheia: true }],
  desenha(cx) {
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const A = cx.artes[0];
    const art = [CAMPO.x, CAMPO.y, CAMPO.w, CAMPO.h];
    const reg = f.imagem(A.img, art, { foco: A.meta.foco, zoom: r.entre(1.05, 1.3) });
    const d = C.tomDaArte(reg, A.meta, { gama: 0.9 });
    const faixas = []; let y = CAMPO.y;
    while (y < CAMPO.y + CAMPO.h) { const h = r.entre(2.5, 24); faixas.push({ y0: y, y1: y + h, dx: r.chance(0.5) ? r.entre(-16, 16) : 0 }); y += h; }
    const dK = R.deslocaFaixas(d, f, faixas);
    const usaPontos = r.chance(0.5), lpiG = r.entre(40, 52), nivG = r.entre(0.45, 0.55);
    let covK = usaPontos && !f.pb ? R.pontos(dK, f, { lpi: lpiG, ang: 45 }) : R.xerox(dK, f, { nivel: f.pb ? 0.5 : nivG, sujeira: f.pb ? 0.2 : 0.1, semente: 5 });
    // arrasto (pixel sort) em algumas faixas
    const arr = faixas.filter(() => r.chance(0.22));
    covK = R.curva(covK, (v) => v);
    for (const fx of arr) {
      const a = Math.max(0, Math.round(fx.y0 * f.pxmm) - covK.y0), b = Math.min(covK.h, Math.round(fx.y1 * f.pxmm) - covK.y0);
      const x0 = Math.floor(r.entre(0.1, 0.6) * covK.w), dec = r.entre(0.992, 0.998);
      for (let yy = a; yy < b; yy++) { let c = 0; const o = yy * covK.w; for (let x = x0; x < covK.w; x++) { c = Math.max(c * dec, covK.a[o + x]); covK.a[o + x] = c; } }
    }
    // varredura
    const per = r.entre(0.8, 1.1);
    covK = R.curva(covK, (v, j) => { const yy = (covK.y0 + Math.floor(j / covK.w)) / f.pxmm; return (yy % per) < per * 0.3 ? v * 0.1 : v; });
    f.aplica('K', covK);
    // canal magma deslocado
    const desl = r.sinal() * r.entre(3, 6);
    const dM = R.deslocaFaixas(d, f, faixas.map((fx) => ({ ...fx, dx: fx.dx + desl + (r.chance(0.3) ? r.entre(-6, 6) : 0) })));
    f.aplica('M', R.grao(dM, f, { tam: 0.12, ganho: 1.2, semente: 17 }), { pb: 'linhasH' });
    // verso fatiado
    const k = r.chance(0.6) ? 'anton' : 'pixelb';
    const vTopo = r.chance(0.4);
    const b = vTopo ? blocoEm(cx.linhas, k, { topo: CAMPO.y + 3, hmax: ev(90), modo: 'igual', vao: 0.1, corpoMax: 70 })
      : blocoEm(cx.linhas, k, { base: ROD_Y - 6, hmax: ev(90), modo: 'igual', vao: 0.1, corpoMax: 70 });
    const cs = T.blocoCmds(b);
    const mt = f.mascaraCmds(cs, 6);
    const halo = R.curva(R.desfoca(mt, 1.4 * f.pxmm), (v) => (v > 0.03 ? 1 : 0));
    f.apaga(halo);
    // fatias: o magma desloca forte; o preto quase não (deslocar o preto no meio da letra parece risco)
    const fatias = []; let yy = b.y0 - 2;
    while (yy < b.y1 + 2) { const h = r.entre(3, 11); fatias.push({ y0: yy, y1: yy + h, dx: r.chance(0.4) ? r.entre(-5, 5) : 0 }); yy += h; }
    f.aplica('M', R.deslocaFaixas(mt, f, fatias.map((fx) => ({ ...fx, dx: fx.dx - 2.4 }))), { pb: 'linhasH' });
    f.aplica('K', mt);
    C.topo(cx, { ...cx.cab, fonte: 'mono' }); C.rodape(cx, { fonte: 'anton' });
  },
};

// ============ 7. 8-BIT ============
export const oitobit = {
  id: 'oitobit', nome: '8-bit', desc: 'tela de jogo antigo: pixel grosso, pontilhado ordenado, pôr do sol em magma',
  papeis: [{ tipos: ['figura', 'vulcao', 'instrumento', 'micro', 'ruina', 'paisagem', 'multidao'], grande: true }],
  desenha(cx) {
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const A = cx.artes[0];
    const pix = r.entre(1.05, 1.5);
    const sx = CAMPO.x + 3, sw = CAMPO.w - 6, sy = CAMPO.y + 3, sh = Math.round(CAMPO.h * r.entre(0.56, 0.64));
    const tela = [sx, sy, sw, sh];
    // pôr do sol pontilhado
    const sol = C.gradiente(cx, tela, [sx, sy + sh], [sx, sy], [[0, 0.95], [0.45, 0.5], [0.8, 0.12], [1, 0]]);
    f.aplica('M', R.bayer(sol, f, { pix }), { pb: 'nada' });
    if (r.chance(0.6)) {
      const scx = sx + sw * r.entre(0.25, 0.75), scy = sy + sh * r.entre(0.35, 0.6), sr = r.entre(18, 30);
      const disco = f.mascara(tela, (ctx) => { ctx.beginPath(); ctx.arc(scx, scy, sr, 0, Math.PI * 2); ctx.fill(); });
      f.aplica('M', R.bayer(disco, f, { pix }), { pb: 'chapado' });
    }
    const reg = f.imagem(A.img, tela, C.enquadra(A.meta, r.entre(1, 1.2)));
    const d = C.tomDaArte(reg, A.meta, { gama: 0.8 });
    const kb = R.bayer(R.curva(d, (v) => Math.min(1, v * 1.1)), f, { pix });
    f.apaga(kb, ['M']); f.aplica('K', kb);
    // moldura de tela
    const e = 1.6;
    f.vetor({ cor: 'K', rets: [[sx - e - 1, sy - e - 1, sw + 2 * e + 2, e], [sx - e - 1, sy + sh + 1, sw + 2 * e + 2, e], [sx - e - 1, sy - 1, e, sh + 2], [sx + sw + 1, sy - 1, e, sh + 2]] });
    // placar: só dados reais (faixa e BPM)
    const fx = cx.frase.faixa && cx.faixas[cx.frase.faixa];
    const hudY = sy + sh + 8.5;
    const esq = fx ? `FASE ${fx.n}` : 'UTM', dir = fx ? (fx.bpm ? `BPM ${fx.bpm}` : 'INSTRUMENTAL') : 'FLVXL';
    f.vetor({ cor: 'K', cmds: T.cmds(esq, 'pixel', 4.2, sx, hudY) });
    const wd = T.largura(dir, 'pixel', 4.2);
    f.vetor({ cor: 'K', cmds: T.cmds(dir, 'pixel', 4.2, sx + sw - wd, hudY) });
    // verso em fonte de pixel com sombra magma
    const topoV = hudY + 6, hV = ROD_Y - 6 - topoV;
    const b = blocoEm(cx.linhas, 'pixel', { x: sx, w: sw, topo: topoV, hmax: hV, modo: 'igual', vao: 0.3, alinha: 'centro', corpoMax: 60 });
    const dy = (ROD_Y - 6 - b.y1) / 2;
    const b2 = { ...b, linhas: b.linhas.map((l) => ({ ...l, y: l.y + dy })) };
    const px = b2.linhas[0].tam * 0.125;   // um pixel da fonte
    C.pintaVerso(cx, b2, { cor: 'K', copia: 'M', desloca: [px, px], engorda: 0.05 });
    C.topo(cx, { ...cx.cab, fonte: 'pixel' }); C.rodape(cx, { fonte: 'pixel' });
  },
};

// ============ 8. MICÉLIO ============
export const micelio = {
  id: 'micelio', nome: 'Micélio', desc: 'placa de cultura: a gravura na lâmina e hifas de magma crescendo pelo papel',
  papeis: [{ tipos: ['micro', 'flor', 'instrumento', 'figura', 'ceu'] }],
  desenha(cx) {
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const A = cx.artes[0];
    const dr = ev(r.entre(46, 58));
    const dcx = r.chance(0.5) ? W / 2 + r.entre(-18, 18) : r.entre(MARG + dr + 2, W - MARG - dr - 2);
    const dcy = CAMPO.y + dr + ev(r.entre(6, 26));
    const b = blocoEm(cx.linhas, r.chance(0.5) ? 'anton' : 'bsd', { base: ROD_Y - 6, hmax: ev(r.entre(62, 82)), modo: 'igual', vao: 0.1, corpoMax: 66 });
    const vb = [b.x0 - 4, b.y0 - 5, b.x1 - b.x0 + 8, b.y1 - b.y0 + 9];
    // hifas
    const sem = r.int(1, 9999), grosso = C.destaqueClaro(cx);
    const hifas = f.mascara([CAMPO.x, CAMPO.y, CAMPO.w, CAMPO.h], (ctx) => {
      const fila = [];
      const n0 = r.int(16, 24);
      for (let i = 0; i < n0; i++) { const a = (i / n0) * Math.PI * 2 + r.entre(-0.12, 0.12); fila.push({ x: dcx + Math.cos(a) * (dr + 1.2), y: dcy + Math.sin(a) * (dr + 1.2), a, g: 0, vida: r.entre(40, 95) }); }
      let total = 0;
      while (fila.length && total < 900) {
        const h = fila.shift(); total++;
        ctx.beginPath(); ctx.moveTo(h.x, h.y);
        ctx.lineWidth = Math.max(0.12, 0.62 / (1 + h.g * 0.6)) * (grosso ? 1.8 : 1);
        const max = h.vida;
        let x = h.x, y = h.y, a = h.a;
        for (let p = 0; p < max; p++) {
          a += (ruido(x * 0.08, y * 0.08, sem) - 0.5) * 0.22 + r.entre(-0.09, 0.09);
          x += Math.cos(a) * 0.9; y += Math.sin(a) * 0.9;
          if (x < CAMPO.x || x > CAMPO.x + CAMPO.w || y < CAMPO.y || y > CAMPO.y + CAMPO.h) break;
          if (Math.hypot(x - dcx, y - dcy) < dr) break;
          if (x > vb[0] && x < vb[0] + vb[2] && y > vb[1] && y < vb[1] + vb[3]) break;
          ctx.lineTo(x, y);
          if (h.g < 7 && p > 4 && r.chance(0.07)) fila.push({ x, y, a: a + r.sinal() * r.entre(0.4, 0.95), g: h.g + 1, vida: max * r.entre(0.45, 0.8) });
        }
        ctx.stroke();
        if (r.chance(0.18)) { ctx.beginPath(); ctx.arc(x, y, r.entre(0.5, 1.3), 0, Math.PI * 2); ctx.fill(); }
      }
    });
    f.aplica(linhaTinta(cx), hifas, { forca: cx.pb ? 0.85 : 1 });
    // a lâmina
    const disco = [dcx - dr, dcy - dr, dr * 2, dr * 2];
    const reg = f.imagem(A.img, disco, C.enquadra(A.meta, r.entre(1.1, 1.5)));
    const d = C.tomDaArte(reg, A.meta, { gama: 0.9 });
    const circ = f.mascara(disco, (ctx) => { ctx.beginPath(); ctx.arc(dcx, dcy, dr - 0.6, 0, Math.PI * 2); ctx.fill(); });
    f.aplica('K', R.multiplica(R.pontos(d, f, { lpi: r.entre(34, 44), ang: 45, ganho: 1.05 }), circ));
    f.vetor({ cor: 'K', cmds: anelCmds(dcx, dcy, dr + 0.2, 0.5) });
    // etiqueta da lâmina
    const et = T.caixaAlta(A.meta.titulo || '');
    if (et) {
      const tam = 2.6, txt = 'FIG. — ' + et;
      const ex = Math.max(MARG, Math.min(W - MARG - T.largura(txt, 'mono', tam), dcx - T.largura(txt, 'mono', tam) / 2));
      f.vetor({ cor: 'K', cmds: T.cmds(txt, 'mono', tam, ex, dcy + dr + 5.5) });
    }
    C.pintaVerso(cx, b, { cor: 'K', copia: 'M', desloca: [1.3, 1.0], apagaFundo: 0 });
    C.topo(cx, cx.cab); C.rodape(cx);
  },
};

function anelCmds(cx, cy, r, e) {
  const pts = (rr, sentido) => { const out = []; for (let i = 0; i <= 96; i++) { const a = (sentido * i / 96) * Math.PI * 2; out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return out; };
  const ext = pts(r + e / 2, 1), int = pts(r - e / 2, -1);
  const cs = [{ type: 'M', x: ext[0][0], y: ext[0][1] }, ...ext.slice(1).map(([x, y]) => ({ type: 'L', x, y })), { type: 'Z' },
    { type: 'M', x: int[0][0], y: int[0][1] }, ...int.slice(1).map(([x, y]) => ({ type: 'L', x, y })), { type: 'Z' }];
  return cs;
}

// ============ 9. LAUDO ============
const METODOS = ['observação direta', 'escuta coletiva', 'leitura em voz alta', 'microscopia de quebrada', 'análise de campo'];
export const laudo = {
  id: 'laudo', nome: 'Laudo', desc: 'laudo de laboratório: amostra na lâmina, campos datilografados, carimbo magma',
  papeis: [{ tipos: ['micro', 'instrumento', 'diagrama', 'ceu', 'flor', 'figura'] }],
  desenha(cx) {
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const A = cx.artes[0];
    const x0 = MARG, w = W - 2 * MARG;
    let y = CAMPO.y + 2;
    // título
    const tit = 'LAUDO', tamT = 24 / 0.859, wT = T.largura(tit, 'anton', tamT);
    f.aplica('K', f.mascaraCmds(T.cmds(tit, 'anton', tamT, x0 - 0.5, y + 24)));
    f.vetor({ cor: 'K', cmds: T.cmds('UNDERGROUND TIPO MAGMA · FLVXL', 'mono', 3.0, x0 + wT + 5, y + 23.4) });
    const yTit = y;
    y += 30;
    f.vetor({ cor: 'K', rets: [[x0, y, w, 0.8], [x0, y + 1.6, w, 0.3]] });
    y += 7;
    // verso assentado na base (decide o espaço que sobra)
    const b = blocoEm(cx.linhas, 'anton', { base: ROD_Y - 6, hmax: CAMPO.h * 0.4, modo: cx.linhas.length > 2 ? 'igual' : (r.chance(0.5) ? 'cada' : 'igual'), vao: 0.1, corpoMax: 64 });
    const ly = b.y0 - 10;
    // campos
    const fx = cx.frase.faixa && cx.faixas[cx.frase.faixa];
    const m = A.meta;
    const campos = [
      ['AMOSTRA', fx ? `faixa ${fx.n} · ${fx.nome}` : (cx.frase.gerada ? 'frase gerada' : 'frase de cartaz')],
      ['MATERIAL', `${m.titulo || m.obra}`],
      ['ORIGEM', `${m.autor}, ${m.ano}`],
      ['MÉTODO', r.de(METODOS)],
      ['REFERÊNCIA', fx && fx.bpm ? `${fx.bpm} BPM` : (fx ? 'instrumental' : 'Underground Tipo Magma')],
    ];
    const altCampos = campos.length * 9.6;
    const banda = ly - 6 - (y + altCampos + 6);
    const grande = banda >= 40;
    const lr = grande ? Math.min(58, banda / 2 - 2) : 17;
    const larg = grande ? w : w - 2 * lr - 10, tam = 3.15;
    for (const [k, v] of campos) {
      f.vetor({ cor: 'K', cmds: T.cmds(k, 'monob', tam, x0, y + 4) });
      const r2 = T.corrido([{ t: v, k: 'mono' }], { x: x0 + 32, y: y + 4, w: larg - 32, tam, maxLinhas: 2 });
      for (const p of r2.partes) f.vetor({ cor: 'K', cmds: p.cmds });
      y += 4 + r2.linhas * tam * 1.3 + 0.8;
      f.vetor({ cor: 'K', rets: [[x0, y - 0.4, larg, 0.2]] });
      y += 1.6;
    }
    // lâmina (amostra)
    let lcx, lcy;
    if (grande) { const meio = (y + 6 + ly - 6) / 2; lcx = r.de([x0 + lr + 6, W / 2, x0 + w - lr - 6]); lcy = meio; }
    else { lcx = x0 + w - lr - 2; lcy = yTit + 30 + 7 + lr + 1; }
    const disco = [lcx - lr, lcy - lr, lr * 2, lr * 2];
    const reg = f.imagem(A.img, disco, C.enquadra(A.meta, r.entre(1.1, 1.6)));
    const d = C.tomDaArte(reg, A.meta, { gama: 0.9 });
    const circ = f.mascara(disco, (ctx) => { ctx.beginPath(); ctx.arc(lcx, lcy, lr - 0.5, 0, Math.PI * 2); ctx.fill(); });
    f.aplica('K', R.multiplica(R.pontos(d, f, { lpi: grande ? 40 : 46, ang: 45, ganho: 1.05 }), circ));
    f.vetor({ cor: 'K', cmds: anelCmds(lcx, lcy, lr, 0.6) });
    const cz = Math.min(9, lr * 0.25);
    f.vetor({ cor: 'K', rets: [[lcx - lr - cz * 0.6, lcy - 0.12, cz, 0.24], [lcx + lr - cz * 0.4, lcy - 0.12, cz, 0.24], [lcx - 0.12, lcy - lr - cz * 0.6, 0.24, cz], [lcx - 0.12, lcy + lr - cz * 0.4, 0.24, cz]] });
    if (grande) {
      const esc = 'x' + r.de(['40', '100', '400']);
      f.vetor({ cor: 'K', cmds: T.cmds('LÂMINA 01 · ' + esc, 'mono', 2.6, lcx - lr, lcy + lr + 5) });
    }
    // resultado
    const lab = 'RESULTADO', lw = T.largura(lab, 'monob', 3.6);
    const marca = f.mascara([x0 - 1, ly - 1, lw + 6, 8], (ctx) => ctx.fillRect(x0, ly, lw + 4, 6));
    const labCs = T.cmds(lab, 'monob', 3.6, x0 + 2, ly + 4.4);
    if (cx.pb) { f.aplica('K', marca); f.apaga(f.mascaraCmds(labCs), ['K']); }
    else { f.aplica('M', marca); f.vetor({ cor: 'K', cmds: labCs }); }
    C.pintaVerso(cx, b, { cor: 'K', copia: null });
    // carimbo
    const sr = r.entre(19, 24);
    const ang = r.entre(-0.5, 0.5);
    const scx = grande ? Math.min(W - MARG - sr - 2, Math.max(MARG + sr + 2, lcx + (lcx > W / 2 ? -1 : 1) * lr * 0.95)) : x0 + w * r.entre(0.45, 0.6);
    const scy = grande ? lcy + lr * r.entre(0.35, 0.7) : ly - sr - 4;
    const txt = 'UNDERGROUND TIPO MAGMA · COLETIVO MUNTU · ';
    const circPts = []; for (let i = 0; i <= 360; i++) { const a = -Math.PI / 2 + ang + (i / 360) * Math.PI * 2; circPts.push([scx + Math.cos(a) * (sr - 5.2), scy + Math.sin(a) * (sr - 5.2)]); }
    const tc = T.noCaminho(txt, 'arqn7', 3.6, circPts, { repete: false, track: 0.06 });
    const s2 = r.int(1, 999);
    const carimbo = f.mascara([scx - sr - 2, scy - sr - 2, sr * 2 + 4, sr * 2 + 4], (ctx) => {
      ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(scx, scy, sr, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(scx, scy, sr - 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); T.desenhaCmds(ctx, tc.cmds); ctx.fill();
      ctx.beginPath(); const cc = T.cmds('FLVXL', 'anton', 8.5, 0, 0); const bb = T.caixa(cc);
      T.desenhaCmds(ctx, T.gira(T.move(cc, scx - (bb.x0 + bb.x1) / 2, scy - (bb.y0 + bb.y1) / 2), ang, scx, scy)); ctx.fill();
    });
    const gasto = R.curva(carimbo, (v, j) => { const xx = (carimbo.x0 + (j % carimbo.w)) / f.pxmm, yy = (carimbo.y0 + Math.floor(j / carimbo.w)) / f.pxmm; return v * (ruido(xx / 1.2, yy / 1.2, s2) > 0.28 ? 1 : 0.2) * (hash2(Math.floor(xx * 9), Math.floor(yy * 9), s2) > 0.12 ? 1 : 0); });
    f.aplica(linhaTinta(cx), gasto, { forca: cx.pb ? 0.75 : 0.95 });
    C.topo(cx, { ...cx.cab, fonte: 'mono' }); C.rodape(cx, { fonte: 'mono' });
  },
};

// ============ 10. CARTA CELESTE ============
export const carta = {
  id: 'carta', nome: 'Carta celeste', desc: 'mapa do céu: a gravura num planisfério com grade, constelação em magma',
  papeis: [{ tipos: ['ceu', 'micro', 'vulcao'], fundo: 'escuro', exige: 'escuro' }],
  desenha(cx) {
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const A = cx.artes[0];
    const kc = Math.min(1, (CAMPO.h - 21 - 42 * Math.sqrt(Math.min(1, C.ESC))) / 176), kc2 = Math.sqrt(kc);
    const Rc = r.entre(84, 92) * kc, ccx = W / 2, ccy = CAMPO.y + Rc + 5;
    const disco = [ccx - Rc, ccy - Rc, Rc * 2, Rc * 2];
    const reg = f.imagem(A.img, disco, { foco: A.meta.foco, zoom: r.entre(1, 1.3), giro: r.entre(-20, 20) });
    const circ = f.mascara(disco, (ctx) => { ctx.beginPath(); ctx.arc(ccx, ccy, Rc, 0, Math.PI * 2); ctx.fill(); });
    const dK = R.tom(reg, { gama: 1 });
    f.aplica('K', R.multiplica(R.pontos(R.curva(dK, (v) => v * 0.9), f, { lpi: r.entre(28, 34), ang: 45 }), circ));
    const dL = R.tom(reg, { luz: true, gama: 0.7 });
    f.aplica('M', R.multiplica(R.grao(dL, f, { tam: 0.12, ganho: 1.25, semente: 3 }), circ), { pb: 'nada' });
    // grade (em papel)
    const grade = f.mascara(disco, (ctx) => {
      ctx.lineWidth = 0.28;
      for (let rr = 15 * kc2; rr < Rc; rr += 15 * kc2) { ctx.beginPath(); ctx.arc(ccx, ccy, rr, 0, Math.PI * 2); ctx.stroke(); }
      for (let a = 0; a < 12; a++) { ctx.beginPath(); ctx.moveTo(ccx, ccy); ctx.lineTo(ccx + Math.cos(a * Math.PI / 6) * Rc, ccy + Math.sin(a * Math.PI / 6) * Rc); ctx.stroke(); }
    });
    f.apaga(R.multiplica(grade, circ), ['K', 'M']);
    // constelação: pontos mais claros ligados
    const pts = [];
    const cand = [];
    const pa = 4 * kc2;
    for (let Y = ccy - Rc + 6; Y < ccy + Rc - 6; Y += pa) for (let X = ccx - Rc + 6; X < ccx + Rc - 6; X += pa) {
      if (Math.hypot(X - ccx, Y - ccy) > Rc - 6) continue;
      const i = Math.min(dL.w - 1, Math.max(0, Math.round(X * f.pxmm) - dL.x0)), j = Math.min(dL.h - 1, Math.max(0, Math.round(Y * f.pxmm) - dL.y0));
      cand.push([dL.a[j * dL.w + i] + hash2(Math.round(X), Math.round(Y), 5) * 0.06, X, Y]);
    }
    cand.sort((a, b) => b[0] - a[0]);
    const nmax = r.int(6, 9);
    for (const c of cand) { if (pts.length >= nmax) break; if (pts.every((p) => Math.hypot(p[0] - c[1], p[1] - c[2]) > 18 * kc)) pts.push([c[1], c[2]]); }
    const ordem = [pts.shift()]; while (pts.length) { const u = ordem[ordem.length - 1]; let bi = 0, bd = Infinity; pts.forEach((p, i) => { const dd = Math.hypot(p[0] - u[0], p[1] - u[1]); if (dd < bd) { bd = dd; bi = i; } }); ordem.push(pts.splice(bi, 1)[0]); }
    const cons = f.mascara(disco, (ctx) => {
      if (!ordem[0]) return;
      ctx.lineWidth = 0.55; ctx.beginPath(); ordem.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      for (const [x, y] of ordem) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill(); }
    });
    const halo = R.curva(R.desfoca(cons, 0.8 * f.pxmm), (v) => (v > 0.04 ? 1 : 0));
    f.apaga(halo, ['K', 'M']);
    if (!cx.pb) f.aplica('M', cons);
    // aro graduado (vetor)
    f.vetor({ cor: 'K', cmds: anelCmds(ccx, ccy, Rc + 1.2, 0.45) });
    const ticks = [];
    for (let g = 0; g < 360; g += 5) {
      const a = g * Math.PI / 180, l = g % 30 === 0 ? 3 : 1.4;
      const x1 = ccx + Math.cos(a) * (Rc + 1.5), y1 = ccy + Math.sin(a) * (Rc + 1.5), x2 = ccx + Math.cos(a) * (Rc + 1.5 + l), y2 = ccy + Math.sin(a) * (Rc + 1.5 + l);
      const nx = -Math.sin(a) * 0.14, ny = Math.cos(a) * 0.14;
      ticks.push({ type: 'M', x: x1 + nx, y: y1 + ny }, { type: 'L', x: x2 + nx, y: y2 + ny }, { type: 'L', x: x2 - nx, y: y2 - ny }, { type: 'L', x: x1 - nx, y: y1 - ny }, { type: 'Z' });
    }
    f.vetor({ cor: 'K', cmds: ticks });
    // legenda e verso
    const leg = T.caixaAlta(A.meta.titulo || '');
    const yLeg = ccy + Rc + 9;
    if (leg) { const lw = T.largura(leg, 'mono', 2.7, 0.08); f.vetor({ cor: 'K', cmds: T.cmds(leg, 'mono', 2.7, (W - lw) / 2, yLeg, { track: 0.08 }) }); }
    const topoV = yLeg + 5, hV = ROD_Y - 5 - topoV;
    const b = blocoEm(cx.linhas, 'anton', { topo: topoV, hmax: hV, modo: 'igual', vao: 0.08, alinha: 'centro', corpoMax: 50 });
    const dy = (ROD_Y - 5 - b.y1) / 2;
    C.pintaVerso(cx, { ...b, linhas: b.linhas.map((l) => ({ ...l, y: l.y + dy })) }, { cor: 'K', copia: 'M', desloca: [1.2, 0.9] });
    C.topo(cx, { ...cx.cab, fonte: 'mono' }); C.rodape(cx, { fonte: 'mono' });
  },
};
