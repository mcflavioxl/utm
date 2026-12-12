// Estéticas 1–5: Fundição, Lambe, Xerox, Espiral, Estêncil
import * as T from './tipo.js';
import * as R from './tratamentos.js';
import * as C from './comum.js';
import { ruido, hash2 } from './semente.js';


// bloco de texto ancorado no topo ou na base de uma faixa
export function blocoEm(linhas, k, { x = C.MARG, w = C.W - 2 * C.MARG, topo, base, hmax, modo = 'igual', vao = 0.1, alinha = 'esq', track = 0, sx = 1, corpoMax = 400 }) {
  let b = T.bloco(linhas, k, { x, y: 0, w, hmax, modo, vao, alinha, track, sx, corpoMax });
  const dy = base !== undefined ? base - b.y1 : topo - b.y0;
  b = { ...b, linhas: b.linhas.map((l) => ({ ...l, y: l.y + dy, caixa: { ...l.caixa, y0: l.caixa.y0 + dy, y1: l.caixa.y1 + dy } })), y0: b.y0 + dy, y1: b.y1 + dy };
  return b;
}

// divide linhas longas em duas, para estéticas que pedem mais linhas
export function maisLinhas(linhas, alvo = 4) {
  let ls = linhas.slice();
  while (ls.length < alvo) {
    let iMax = -1, max = 0;
    ls.forEach((l, i) => { const n = l.split(' ').length; if (n > 1 && l.length > max) { max = l.length; iMax = i; } });
    if (iMax < 0) break;
    const ps = ls[iMax].split(' ');
    let melhor = 1, dif = Infinity;
    for (let c = 1; c < ps.length; c++) { const a = ps.slice(0, c).join(' ').length, b = ps.slice(c).join(' ').length; if (Math.abs(a - b) < dif) { dif = Math.abs(a - b); melhor = c; } }
    ls.splice(iMax, 1, ps.slice(0, melhor).join(' '), ps.slice(melhor).join(' '));
  }
  return ls;
}

const temAcento = (s) => /[ÁÉÍÓÚÂÊÔÃÕÀ]/.test(s);

// ============ 1. FUNDIÇÃO ============
export const fundicao = {
  id: 'fundicao', nome: 'Fundição', desc: 'duas gravuras fundidas em preto e magma, verso em desregistro',
  papeis: [
    { tipos: ['figura', 'multidao', 'vulcao', 'paisagem', 'micro', 'ruina', 'flor', 'instrumento'], fundo: 'claro', grande: true, cheia: true },
    { tipos: ['ceu', 'vulcao', 'micro', 'multidao'], fundo: 'escuro', opcional: true },
  ],
  desenha(cx) {
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const [A, B] = cx.artes;
    const vTopo = r.chance(0.4);
    const corteTipo = r.de(['rasgado', 'tesoura', 'faixa', 'inteiro']);
    const hV = ev(r.entre(78, 104));
    const art = [CAMPO.x, CAMPO.y, CAMPO.w, CAMPO.h];
    // gravura base em preto
    const regA = f.imagem(A.img, art, { foco: A.meta.foco, zoom: r.entre(1, 1.2), espelho: r.chance(0.25) });
    const dA = C.tomDaArte(regA, A.meta, { gama: 0.95 });
    const trat = r.de(['pontos', 'pontos', 'xerox', 'linhas']);
    let cov = trat === 'pontos' ? R.pontos(dA, f, { lpi: r.entre(28, 40), ang: r.de([45, 15, 75]), ganho: 1.05 })
      : trat === 'xerox' ? R.xerox(dA, f, { nivel: r.entre(0.42, 0.55), sujeira: 0.22, semente: r.int(1, 999) })
        : R.linhas(dA, f, { lpi: r.entre(26, 36), ang: r.de([0, 90, 30, 60]), ganho: 1.05 });
    if (corteTipo !== 'inteiro') {
      const sem = r.int(1, 9999);
      const m = f.mascara(art, (ctx) => {
        if (corteTipo === 'rasgado') {
          const ins = r.entre(4, 14), y0 = vTopo ? CAMPO.y + hV * 0.55 : CAMPO.y + ins;
          const h = vTopo ? CAMPO.h - hV * 0.55 - ins : CAMPO.h - hV * 0.5 - ins;
          C.poligono(ctx, C.pontosRasgado(CAMPO.x + r.entre(0, 8), y0, CAMPO.w - r.entre(0, 16), h, sem, { amp: 1.6, lados: vTopo ? 'tb' : 'tbde' }));
        } else if (corteTipo === 'tesoura') {
          C.poligono(ctx, C.pontosTesoura(CAMPO.x, CAMPO.y + (vTopo ? hV * 0.5 : 0), CAMPO.w, CAMPO.h - hV * 0.5, r, { lados: r.int(5, 7) }));
        } else {
          const y0 = vTopo ? CAMPO.y + hV + 4 : CAMPO.y;
          C.poligono(ctx, C.pontosRasgado(CAMPO.x - 4, y0, CAMPO.w + 8, CAMPO.h - hV - 4, sem, { amp: 2.2, lados: vTopo ? 't' : 'b' }));
        }
        ctx.fill();
      });
      cov = R.multiplica(cov, m);
    }
    f.aplica('K', cov);
    // luz em magma
    if (B) {
      const ab = r.chance(0.5) ? art : [CAMPO.x, vTopo ? CAMPO.y + CAMPO.h * 0.3 : CAMPO.y, CAMPO.w, CAMPO.h * 0.7];
      const regB = f.imagem(B.img, ab, { foco: B.meta.foco, zoom: r.entre(1, 1.35), giro: r.chance(0.3) ? r.de([90, -90]) : 0 });
      const noturna = B.meta.fundo === 'escuro';
      const dB = noturna ? R.tom(regB, { luz: true, gama: B.meta.tipo === 'ceu' ? 0.85 : 1.5 }) : R.tom(regB, { gama: 1.25 });
      let covB = r.chance(0.6) ? R.grao(dB, f, { tam: 0.12, ganho: noturna ? 1.2 : 0.9, semente: r.int(1, 99) }) : R.pontos(dB, f, { lpi: r.entre(22, 30), ang: 15, ganho: noturna ? 1.15 : 0.85 });
      const g = C.gradiente(cx, ab, [ab[0], ab[1]], [ab[0], ab[1] + ab[3]], vTopo ? [[0, 0.25], [0.5, 1], [1, 1]] : [[0, 1], [0.6, 1], [1, 0.3]]);
      covB = R.multiplica(covB, g);
      f.aplica('M', covB);
    } else {
      const cxs = CAMPO.x + r.entre(0.25, 0.75) * CAMPO.w, cys = CAMPO.y + r.entre(0.2, 0.5) * CAMPO.h, rr = ev(r.entre(34, 62), 0.6);
      const sol = f.mascara([cxs - rr, cys - rr, rr * 2, rr * 2], (ctx) => { ctx.beginPath(); ctx.arc(cxs, cys, rr, 0, Math.PI * 2); ctx.fill(); });
      f.aplica('M', R.grao(R.curva(sol, (v) => v * 0.92), f, { tam: 0.12, semente: 4 }), { pb: 'chapado' });
    }
    // verso
    const modo = cx.linhas.length > 1 && r.chance(0.5) ? 'cada' : 'igual';
    const b = vTopo
      ? blocoEm(cx.linhas, 'anton', { topo: CAMPO.y + 2, hmax: hV, modo, vao: 0.11, corpoMax: 70 })
      : blocoEm(cx.linhas, 'anton', { base: ROD_Y - 5, hmax: hV, modo, vao: 0.11, corpoMax: 70 });
    const inv = r.chance(0.3);
    C.pintaVerso(cx, b, { cor: inv ? 'M' : 'K', copia: inv ? 'K' : 'M', desloca: [r.entre(1.2, 2.1), r.entre(0.8, 1.5)], apagaFundo: 2.4, forcaCopia: inv ? 0.9 : 1 });
    C.topo(cx, cx.cab); C.rodape(cx);
  },
};

// ============ 2. LAMBE (tipográfico) ============
export const lambe = {
  id: 'lambe', nome: 'Lambe', desc: 'cartaz de rua tipográfico: tipos de madeira, faixas chapadas, uma vinheta',
  papeis: [{ tipos: ['figura', 'vulcao', 'micro', 'instrumento', 'flor', 'ceu', 'multidao', 'paisagem'], opcional: true }],
  desenha(cx) {
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const A = cx.artes[0];
    const npal = cx.linhas.join(' ').split(' ').length;
    let ls = maisLinhas(cx.linhas, npal >= 3 ? Math.min(npal, r.int(3, 5)) : cx.linhas.length);
    const temVinheta = A && r.chance(0.8);
    let hVin = temVinheta ? ev(r.entre(42, 60)) : 0;
    const posVin = r.de(['topo', 'base', 'meio']);
    const gap = 2.6;
    const fontes = ls.map((_, i) => (i % 2 === 0 ? (r.chance(0.7) ? 'anton' : 'bsd') : (r.chance(0.6) ? 'bsd' : 'anton')));
    // corpos: cada linha ocupa a largura, com teto de altura
    const capMax = ev(64, 0.5);
    let tams = ls.map((l, i) => Math.min(T.corpoParaLargura(l, fontes[i], CAMPO.w - 8), capMax / (fontes[i] === 'anton' ? 0.86 : 0.8)));
    const caps = () => tams.map((t, i) => t * (fontes[i] === 'anton' ? 0.86 : 0.8) + (temAcento(ls[i]) ? t * 0.2 : 0) + t * 0.12);
    const disp = CAMPO.h - hVin - (temVinheta ? gap * 2 : 0) - gap * (ls.length - 1) - 4;
    let tot = caps().reduce((s, v) => s + v, 0);
    if (tot > disp) { const k = disp / tot; tams = tams.map((t) => t * k); tot = disp; }
    let sobra = disp - tot;
    if (temVinheta && sobra > 20) { const ganho = Math.min(sobra - 12, 60); hVin += ganho; sobra -= ganho; }
    // tratamentos por linha
    const trat = ls.map(() => 'K');
    const ordem = r.embaralha(ls.map((_, i) => i));
    trat[ordem[0]] = 'faixa';
    if (ls.length > 2) trat[ordem[1]] = r.chance(0.6) ? 'reverso' : 'M';
    if (ls.length > 3) trat[ordem[2]] = 'M';
    const extra = sobra / (ls.length + (temVinheta ? 1 : 0));
    let y = CAMPO.y + 2;
    const desenhaVinheta = (y0) => {
      const cxv = [CAMPO.x, y0, CAMPO.w, hVin];
      const reg = f.imagem(A.img, cxv, C.enquadra(A.meta, r.entre(1, 1.3)));
      const d = C.tomDaArte(reg, A.meta, { gama: 0.9 });
      f.aplica('K', R.pontos(d, f, { lpi: r.entre(30, 42), ang: 45, ganho: 1.1 }));
      f.vetor({ cor: 'K', rets: [[CAMPO.x, y0 - 1.2, CAMPO.w, 0.5], [CAMPO.x, y0 + hVin + 0.7, CAMPO.w, 0.5]] });
    };
    if (temVinheta && posVin === 'topo') { desenhaVinheta(y); y += hVin + gap + extra; }
    const meio = Math.floor(ls.length / 2);
    for (let i = 0; i < ls.length; i++) {
      if (temVinheta && posVin === 'meio' && i === meio) { desenhaVinheta(y); y += hVin + gap + extra; }
      const k = fontes[i], tam = tams[i], cap = tam * (k === 'anton' ? 0.86 : 0.8), acima = temAcento(ls[i]) ? tam * 0.2 : 0;
      const larg = T.largura(ls[i], k, tam);
      const bandaH = cap + acima + tam * 0.12 + extra * 0.6;
      const by = y, base = y + acima + cap + (bandaH - cap - acima) / 2 - tam * 0.02;
      const x = CAMPO.x + (CAMPO.w - larg) / 2;
      const cs = T.cmds(ls[i], k, tam, x, base);
      // textura de tipo de madeira gasto
      const gasto = (m) => {
        const s = r.int(1, 999);
        return R.curva(m, (v, j) => {
          const xx = m.x0 + (j % m.w), yy = m.y0 + Math.floor(j / m.w);
          const X = xx / f.pxmm, Y = yy / f.pxmm;
          const veio = ruido(X / 0.5, Y / 5, s) > 0.83 ? 0.85 : 0;
          const falha = ruido(X / 3, Y / 3, s + 7) > 0.8 ? (f.pb ? 1 : 0.6) : 0;
          return v * (1 - Math.max(veio, falha));
        });
      };
      if (trat[i] === 'faixa' || trat[i] === 'reverso') {
        const banda = f.mascara([CAMPO.x, by, CAMPO.w, bandaH], (ctx) => { ctx.fillRect(CAMPO.x, by, CAMPO.w, bandaH); });
        if (trat[i] === 'faixa') { f.aplica('M', R.grao(R.curva(banda, (v) => v * 0.96), f, { tam: 0.1, semente: 9 }), { pb: 'chapado' }); f.aplica('K', gasto(f.mascaraCmds(cs))); }
        else { f.aplica('K', R.curva(banda, (v) => v * 0.97)); f.apaga(f.mascaraCmds(cs), ['K']); }
      } else {
        f.aplica(trat[i], gasto(f.mascaraCmds(cs)), { pb: 'contorno' });
      }
      y += bandaH + gap + extra * 0.4;
      if (i < ls.length - 1 && r.chance(0.35)) f.vetor({ cor: 'K', rets: [[CAMPO.x, y - gap / 2 - 0.6, CAMPO.w, 0.35], [CAMPO.x, y - gap / 2 + 0.3, CAMPO.w, 0.35]] });
    }
    if (temVinheta && posVin === 'base') { y = Math.max(y, ROD_Y - 4 - hVin); desenhaVinheta(Math.min(y, ROD_Y - 4 - hVin)); }
    C.topo(cx, cx.cab); C.rodape(cx);
  },
};

// ============ 3. XEROX (fanzine) ============
export const xerox = {
  id: 'xerox', nome: 'Xerox', desc: 'fanzine punk: fotocópia rasgada, fita crepe, verso em tarja recortada',
  papeis: [
    { tipos: ['figura', 'multidao', 'micro', 'ruina', 'vulcao', 'instrumento'], fundo: 'claro', grande: true, cheia: true },
    { tipos: ['micro', 'instrumento', 'diagrama', 'figura', 'flor'], opcional: true },
  ],
  desenha(cx) {
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const [A, B] = cx.artes;
    // sol/mancha magma atrás
    const scx = CAMPO.x + r.entre(0.2, 0.8) * CAMPO.w, scy = CAMPO.y + r.entre(0.15, 0.55) * CAMPO.h, sr = ev(r.entre(40, 70), 0.6);
    const blob = f.mascara([scx - sr * 1.3, scy - sr * 1.3, sr * 2.6, sr * 2.6], (ctx) => {
      ctx.beginPath();
      const n = 40, s = r.int(1, 99);
      for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, rr = sr * (0.86 + 0.28 * ruido(Math.cos(a) * 1.5 + 5, Math.sin(a) * 1.5 + 5, s)); const px = scx + Math.cos(a) * rr, py = scy + Math.sin(a) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.fill();
    });
    f.aplica('M', R.grao(R.curva(blob, (v) => v * 0.9), f, { tam: 0.13, semente: 21 }), { pb: 'listras' });
    // fotocópia principal, girada e rasgada
    const gw = CAMPO.w * r.entre(0.78, 0.95), gh = CAMPO.h * r.entre(0.55, 0.7);
    const gx = CAMPO.x + r.entre(0, CAMPO.w - gw), gy = CAMPO.y + r.entre(4, CAMPO.h * 0.18);
    const giro = r.entre(-4, 4);
    const cxA = [gx, gy, gw, gh];
    const regA = f.imagem(A.img, cxA, { foco: A.meta.foco, zoom: r.entre(1.05, 1.3), giro });
    const dA = C.tomDaArte(regA, A.meta, { gama: 0.85 });
    let cov = R.xerox(dA, f, { nivel: r.entre(0.4, 0.52), suave: 0.05, sujeira: 0.26, semente: r.int(1, 99) });
    const sem = r.int(1, 9999);
    const papel = f.mascara(cxA, (ctx) => {
      ctx.translate(gx + gw / 2, gy + gh / 2); ctx.rotate(giro * Math.PI / 180); ctx.translate(-(gx + gw / 2), -(gy + gh / 2));
      C.poligono(ctx, C.pontosRasgado(gx + 3, gy + 3, gw - 6, gh - 6, sem, { amp: 1.8, passo: 0.7 })); ctx.fill();
    });
    cov = R.multiplica(cov, papel);
    f.apaga(papel, ['M']);
    f.aplica('K', cov);
    // recorte de tesoura menor
    if (B) {
      const bw = ev(r.entre(55, 85), 0.7), bh = bw * r.entre(0.8, 1.2);
      const bx = r.chance(0.5) ? CAMPO.x + r.entre(0, 20) : CAMPO.x + CAMPO.w - bw - r.entre(0, 20);
      const by = gy + gh - bh * r.entre(0.35, 0.6);
      const cxB = [bx, by, bw, bh];
      const regB = f.imagem(B.img, cxB, { ...C.enquadra(B.meta, r.entre(1, 1.2)), giro: -giro * 1.5 });
      const dB = C.tomDaArte(regB, B.meta);
      const pts = C.pontosTesoura(bx, by, bw, bh, r, { lados: r.int(5, 7) });
      const corte = f.mascara(cxB, (ctx) => { C.poligono(ctx, pts); ctx.fill(); });
      f.apaga(corte, ['K', 'M']);
      f.aplica('K', R.multiplica(R.pontos(dB, f, { lpi: r.entre(18, 24), ang: 45, ganho: 1.1 }), corte));
    }
    // fita crepe
    const fita = (x, y, ang) => {
      const fw = 26, fh = 8;
      const m = f.mascara([x - 20, y - 20, 40, 40], (ctx) => { ctx.translate(x, y); ctx.rotate(ang); C.poligono(ctx, C.pontosRasgado(-fw / 2, -fh / 2, fw, fh, r.int(1, 99), { amp: 0.6, passo: 0.6, lados: 'ed' })); ctx.fill(); });
      f.apaga(m, ['K', 'M']);
      f.aplica('K', R.pontos(R.curva(m, (v) => v * 0.16), f, { lpi: 55, ang: 30 }));
    };
    fita(gx + 6, gy + 2, r.entre(-0.8, -0.4)); fita(gx + gw - 6, gy + 2, r.entre(0.4, 0.8));
    if (r.chance(0.5)) fita(gx + gw * 0.5, gy + gh - 1, r.entre(-0.2, 0.2));
    // verso em tarjas
    const k = r.chance(0.5) ? 'arqn7' : 'monob';
    let tams = cx.linhas.map((l) => Math.min(T.corpoParaLargura(l, k, CAMPO.w * r.entre(0.7, 0.92)), 30));
    let alt = tams.reduce((s, t) => s + t * 1.25 + 2.2, 0);
    if (C.ESC < 1 && alt > CAMPO.h * 0.55) { const q = (CAMPO.h * 0.55 - 2.2 * tams.length) / (alt - 2.2 * tams.length); tams = tams.map((t) => t * q); alt = CAMPO.h * 0.55; }
    let y = Math.min(ROD_Y - 6 - alt, Math.max(gy + gh * 0.55, CAMPO.y + CAMPO.h * 0.5));
    const lado = r.chance(0.5);
    for (let i = 0; i < cx.linhas.length; i++) {
      const tam = tams[i], l = cx.linhas[i];
      const lw = T.largura(l, k, tam), padX = tam * 0.28;
      const bruto = T.cmds(l, k, tam, 0, 0), bb = T.caixa(bruto);
      const padY = tam * 0.16, bh = (bb.y1 - bb.y0) + 2 * padY;
      const x = lado ? CAMPO.x + r.entre(0, 6) : CAMPO.x + CAMPO.w - lw - 2 * padX - r.entre(0, 6);
      const ang = r.entre(-2.2, 2.2) * Math.PI / 180;
      const cxr = x + lw / 2 + padX, cyr = y + bh / 2;
      const cs = T.gira(T.move(bruto, x + padX, y + padY - bb.y0), ang, cxr, cyr);
      const tarja = f.mascara([x - 6, y - 6, lw + 2 * padX + 12, bh + 12], (ctx) => { ctx.translate(cxr, cyr); ctx.rotate(ang); ctx.fillRect(-lw / 2 - padX, -bh / 2, lw + 2 * padX, bh); });
      f.apaga(tarja, ['M']);
      f.aplica('K', tarja);
      f.apaga(f.mascaraCmds(cs), ['K']);
      y += bh + 2.2;
    }
    C.topo(cx, cx.cab); C.rodape(cx);
  },
};

// ============ 4. ESPIRAL ============
export const espiral = {
  id: 'espiral', nome: 'Espiral', desc: 'disco de vinil em sulcos, verso girando em espiral como lava',
  papeis: [
    { tipos: ['micro', 'ceu', 'figura', 'vulcao', 'flor', 'instrumento', 'multidao'] },
    { tipos: ['ceu', 'vulcao'], fundo: 'escuro', opcional: true },
  ],
  desenha(cx) {
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const [A, B] = cx.artes;
    // o verso pede pelo menos ~37 mm embaixo; no quadrado e no post o disco encolhe
    const Rmax = Math.min((W - 2 * MARG) / 2 - 1, (CAMPO.h - 10 - 37.5 * Math.sqrt(Math.min(1, C.ESC))) / 2);
    const kd = Rmax / 96, kd2 = Math.sqrt(kd);
    const ccx = W / 2, ccy = CAMPO.y + Rmax + 2;
    const Rd = r.entre(44, 54) * kd;
    // anel magma
    const anel = f.mascara([ccx - Rd - 8, ccy - Rd - 8, (Rd + 8) * 2, (Rd + 8) * 2], (ctx) => { ctx.beginPath(); ctx.arc(ccx, ccy, Rd + 5.5 * kd2, 0, Math.PI * 2); ctx.arc(ccx, ccy, Rd + 1.2 * kd2, 0, Math.PI * 2, true); ctx.fill('evenodd'); });
    f.aplica('M', R.grao(anel, f, { tam: 0.12, semente: 3 }), { pb: 'chapado' });
    // disco: gravura em sulcos concêntricos
    const cxD = [ccx - Rd, ccy - Rd, Rd * 2, Rd * 2];
    const reg = f.imagem(A.img, cxD, { ...C.enquadra(A.meta, r.entre(1.05, 1.4)), giro: r.entre(-10, 10) });
    const d = C.tomDaArte(reg, A.meta, { gama: 0.9 });
    const cel = 25.4 / r.entre(30, 38), celpx = cel * f.pxmm;
    const sulco = R.curva(d, (v, j) => {
      const xx = (d.x0 + (j % d.w) + 0.5) / f.pxmm - ccx, yy = (d.y0 + Math.floor(j / d.w) + 0.5) / f.pxmm - ccy;
      const rr = Math.hypot(xx, yy);
      if (rr > Rd || rr < 2.2) return 0;
      if (celpx < 2.6) return v * 0.9;
      const t = 0.5 - 0.5 * Math.cos(Math.PI * 2 * rr / cel);
      return Math.min(1, Math.max(0, (Math.min(1, v * 1.1 + 0.04) - t) * celpx / Math.PI / 1.1 + 0.5));
    });
    f.aplica('K', sulco);
    // luz no disco (magma) se houver gravura escura
    if (B) {
      const regB = f.imagem(B.img, cxD, { foco: B.meta.foco, zoom: 1.2 });
      const dB = R.tom(regB, { luz: B.meta.fundo === 'escuro', gama: 0.8 });
      const disco = f.mascara(cxD, (ctx) => { ctx.beginPath(); ctx.arc(ccx, ccy, Rd, 0, Math.PI * 2); ctx.fill(); });
      f.aplica('M', R.multiplica(R.grao(dB, f, { tam: 0.12, ganho: 0.9, semente: 8 }), disco));
    }
    // espiral de texto
    const texto = cx.linhas.join(' ') + ' · ';
    const passo = r.entre(10.5, 13) * Math.pow(kd, 0.75), tam = passo * 0.92, r0 = Rd + 10 * kd, voltas = (Rmax - tam * 0.95 - r0) / passo;
    const pts = []; const a0 = -Math.PI / 2 + r.entre(-0.5, 0.5);
    const N = Math.ceil(voltas * 720);
    for (let i = 0; i <= N; i++) { const a = a0 + (i / 720) * Math.PI * 2, rr = r0 + passo * (a - a0) / (Math.PI * 2); pts.push([ccx + Math.cos(a) * rr, ccy + Math.sin(a) * rr]); }
    const g = T.noCaminho(T.caixaAlta(texto), 'anton', tam, pts, { repete: true, track: 0.03 });
    f.aplica('K', f.mascara([MARG, CAMPO.y, W - 2 * MARG, ccy + Rmax + 6 - CAMPO.y], (ctx) => { ctx.beginPath(); T.desenhaCmds(ctx, g.cmds); ctx.fill('nonzero'); }));
    // verso grande embaixo
    const topoV = ccy + Rmax + 6, hV = ROD_Y - 5 - topoV;
    const b = blocoEm(cx.linhas, 'anton', { topo: topoV, hmax: hV, modo: 'igual', vao: 0.08, alinha: 'centro', corpoMax: 60 });
    const dy = (ROD_Y - 5 - b.y1) / 2;
    const b2 = { ...b, linhas: b.linhas.map((l) => ({ ...l, y: l.y + dy })) };
    C.pintaVerso(cx, b2, { cor: 'K', copia: 'M', desloca: [1.5, 1.1] });
    C.topo(cx, cx.cab); C.rodape(cx);
  },
};

// ============ 5. ESTÊNCIL ============
export const estencil = {
  id: 'estencil', nome: 'Estêncil', desc: 'molde vazado em duas camadas, spray e letras de estêncil',
  papeis: [{ tipos: ['figura', 'micro', 'instrumento', 'vulcao', 'flor', 'ruina'], fundo: 'claro', grande: true, minTinta: 0.2 }],
  desenha(cx) {
    const { W, H, MARG, CAMPO, ROD_Y, ev } = C;
    const { f, r } = cx; const A = cx.artes[0];
    const vTopo = r.chance(0.45);
    const hV = ev(r.entre(70, 92));
    const area = vTopo ? [CAMPO.x, CAMPO.y + hV + 2, CAMPO.w, CAMPO.h - hV - 2] : [CAMPO.x, CAMPO.y, CAMPO.w, CAMPO.h - hV - 2];
    const reg = f.imagem(A.img, area, { ...C.enquadra(A.meta, r.entre(1, 1.2)), espelho: r.chance(0.3) });
    let d = C.tomDaArte(reg, A.meta, { gama: 0.8 });
    d = R.desfoca(d, 0.35 * f.pxmm);
    const lim1 = r.entre(0.5, 0.6), lim2 = r.entre(0.22, 0.32);
    const escuro = R.curva(d, (v) => Math.min(1, Math.max(0, (v - lim1) * 14 + 0.5)));
    const medio = R.curva(d, (v) => Math.min(1, Math.max(0, (v - lim2) * 14 + 0.5)));
    // pontes do molde: faixas finas sem tinta
    const pontes = r.chance(0.6);
    const ponte = (m, passoP) => (pontes ? R.curva(m, (v, j) => { const yy = (m.y0 + Math.floor(j / m.w)) / f.pxmm; return (yy % passoP) < 0.55 ? 0 : v; }) : m);
    // spray: borda estourada e respingos
    const spray = (m, sem) => {
      const larga = R.desfoca(m, 1.6 * f.pxmm);
      return R.curva(larga, (v, j) => {
        const xx = m.x0 + (j % m.w), yy = m.y0 + Math.floor(j / m.w);
        const n = hash2(Math.floor(xx / (0.11 * f.pxmm)), Math.floor(yy / (0.11 * f.pxmm)), sem);
        const base = m.a[j];
        return Math.max(base, v > 0.04 && n > 1 - v * 0.45 ? 1 : 0);
      });
    };
    f.aplica('M', spray(ponte(medio, 13), 5));
    f.aplica('K', spray(ponte(escuro, 9), 9));
    // verso em letras de estêncil, borrifado
    const b = vTopo
      ? blocoEm(cx.linhas, 'stencil', { topo: CAMPO.y + 1, hmax: hV, modo: 'igual', vao: 0.06, corpoMax: 90 })
      : blocoEm(cx.linhas, 'stencil', { base: ROD_Y - 5, hmax: hV, modo: 'igual', vao: 0.06, corpoMax: 90 });
    const cs = T.blocoCmds(b);
    const mt = f.mascaraCmds(cs, 3);
    f.apaga(R.curva(R.desfoca(mt, 1.2 * f.pxmm), (v) => (v > 0.05 ? 1 : 0)), ['K', 'M']);
    const cor = r.chance(0.5) ? 'K' : 'M';
    f.aplica(cor, spray(mt, 13), { pb: 'chapado' });
    C.topo(cx, { ...cx.cab, fonte: 'stencil' }); C.rodape(cx, { fonte: 'stencil' });
  },
};
