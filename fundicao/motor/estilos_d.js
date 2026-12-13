// Estética 13: Esqueleto (id 'molde'). Repete a composição da foto do molde: onde ficam as formas chapadas, a imagem e o texto,
// com a letra, o alinhamento e o tratamento de imagem do estilo que o app reconheceu na foto.
// O texto da foto não é copiado: no lugar dele entram o verso e as informações reais do cartaz.
import * as T from './tipo.js';
import * as R from './tratamentos.js';
import * as C from './comum.js';
import { blocoEm } from './estilos_a.js';
import { ESTILOS_GRAFICOS } from './molde.js';

// sem molde: um arranjo suíço simples
const PADRAO = {
  textos: [{ caixa: [0.03, 0.03, 0.82, 0.22], linhas: 2, corpo: 0.09, alinha: 'esquerda', peso: 'pesado', letra: 1, fundo: 0, vazado: false },
    { caixa: [0.03, 0.84, 0.4, 0.12], linhas: 4, corpo: 0.014, alinha: 'esquerda', peso: 'medio', letra: 1, fundo: 0, vazado: false }],
  formas: [{ tipo: 'circulo', cor: 'acento', caixa: [0.52, 0.36, 0.44, 0.34], area: 0.1 }],
  imagens: [{ caixa: [0.03, 0.34, 0.55, 0.46], cor: 'tinta', area: 0.25 }],
  medidas: { simetria: 0.2 }, proporcao: 0.75,
};
const ALINHA = { esquerda: 'esq', centro: 'centro', direita: 'dir' };
const TODAS = ['figura', 'vulcao', 'micro', 'instrumento', 'flor', 'ceu', 'multidao', 'paisagem', 'ruina', 'diagrama'];

export const molde = {
  id: 'molde', nome: 'Esqueleto', desc: 'repete a composição da foto do molde: onde ficam as formas, a imagem e o texto',
  papeis: [{ tipos: TODAS, grande: true }, { tipos: TODAS, opcional: true, pula: 0.4 }],
  desenha(cx) {
    const { CAMPO } = C;
    const { f, r } = cx;
    const m = cx.molde, L = (m && m.layout) || PADRAO;
    const idEst = (m && m.estilo && m.estilo[0].id) || 'suico', est = { id: idEst, ...ESTILOS_GRAFICOS[idEst] };
    const espelho = false;   // o pedido é repetir a composição da foto, não inverter
    const desloca = [r.entre(-0.015, 0.015), r.entre(-0.012, 0.012)];
    // foto (0..1) → campo do cartaz (mm). A proporção da foto se ajusta ao formato escolhido.
    const X = (u) => CAMPO.x + (espelho ? 1 - u : u) * CAMPO.w + desloca[0] * CAMPO.w;
    const Y = (v) => CAMPO.y + v * CAMPO.h + desloca[1] * CAMPO.h;
    const caixa = ([u, v, w, h]) => { const x0 = X(espelho ? u + w : u), y0 = Y(v); return [x0, y0, w * CAMPO.w, h * CAMPO.h]; };
    const camada = (cor) => (cor === 'tinta' ? 'K' : 'M');
    const prop = L.proporcao || 0.75;
    const angMM = (th) => { const a = Math.atan2(Math.sin(th) * CAMPO.h * prop, Math.cos(th) * CAMPO.w); return espelho ? -a : a; };
    const caixaPts = (P) => { const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]); const x0 = Math.min(...xs) - 1, y0 = Math.min(...ys) - 1; return [x0, y0, Math.max(...xs) + 1 - x0, Math.max(...ys) + 1 - y0]; };

    // 1) formas chapadas, das maiores para as menores
    const formas = (L.formas || []).slice(0, 14);
    for (const fo of formas) {
      const [x, y, w, h] = caixa(fo.caixa), folga = 2;
      let msk;
      if (fo.tipo === 'circulo') {
        const rr = Math.min(w, h) / 2, ccx = x + w / 2, ccy = y + h / 2;
        msk = f.mascara([ccx - rr - folga, ccy - rr - folga, 2 * rr + 2 * folga, 2 * rr + 2 * folga], (ctx) => { ctx.beginPath(); ctx.arc(ccx, ccy, rr, 0, Math.PI * 2); ctx.fill(); });
      } else if (fo.tipo === 'diagonal' && fo.centro) {
        // a faixa girada: os quatro cantos levados da foto para o cartaz
        const th = fo.ang, [cu, cv] = fo.centro, cs = Math.cos(th), sn = Math.sin(th);
        const pt = (a, b) => [X(cu + a * cs - b * sn), Y(cv + (a * sn + b * cs) * prop)];
        const P = [pt(-fo.comp / 2, -fo.larg / 2), pt(fo.comp / 2, -fo.larg / 2), pt(fo.comp / 2, fo.larg / 2), pt(-fo.comp / 2, fo.larg / 2)];
        msk = f.mascara(caixaPts(P), (ctx) => { ctx.beginPath(); P.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fill(); });
      } else if (fo.tipo === 'poligono' && fo.pontos) {
        const P = fo.pontos.map(([u, v]) => [X(u), Y(v)]);
        msk = f.mascara(caixaPts(P), (ctx) => { ctx.beginPath(); P.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fill(); });
      } else if (fo.tipo === 'mancha' && fo.mascara) {
        const { w: mw, h: mh, bits } = fo.mascara, cw = w / mw, ch = h / mh;
        const bruto = f.mascara([x - folga, y - folga, w + 2 * folga, h + 2 * folga], (ctx) => {
          ctx.beginPath();
          for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) if (bits[j * mw + i] === '1') ctx.rect(x + (espelho ? mw - 1 - i : i) * cw - 0.05, y + j * ch - 0.05, cw + 0.1, ch + 0.1);
          ctx.fill();
        });
        msk = R.curva(R.desfoca(bruto, Math.min(cw, ch) * 0.6 * f.pxmm), (v) => Math.min(1, Math.max(0, (v - 0.5) * 14 + 0.5)));   // contorno firme e arredondado
      } else {
        msk = f.mascara([x, y, w, h], (ctx) => ctx.fillRect(x, y, w, h));
      }
      const forca = fo.cor === 'outra' ? 0.5 : 1;
      f.aplica(camada(fo.cor), forca === 1 ? msk : R.curva(msk, (v) => v * forca), { pb: fo.cor === 'outra' || fo.area > 0.15 ? 'textura' : 'chapado' });
    }

    // 2) imagens: a gravura no lugar e no jeito da imagem da foto
    const artes = cx.artes.filter(Boolean), usadas = [];
    (L.imagens || []).slice(0, 2).forEach((im, i) => {
      const A = artes[i % Math.max(1, artes.length)]; if (!A) return;
      const box = caixa(im.caixa);
      const reg = f.imagem(A.img, box, { ...C.enquadra(A.meta, 1), espelho: espelho !== r.chance(0.2) });
      const t = C.tomDaArte(reg, A.meta, { gama: 0.95 });
      let cob;
      if (est.trata === 'xerox') cob = R.xerox(t, f, { nivel: 0.5, sujeira: 0.14, semente: 5 + i });
      else if (est.trata === 'grao') cob = R.grao(t, f, { tam: 0.13, semente: 9 + i });
      else if (est.trata === 'linhas') cob = R.linhas(t, f, { lpi: 22, ang: 90 });
      else if (est.trata === 'bayer') cob = R.bayer(t, f, { pix: 1.1 });
      else if (est.trata === 'traco') cob = R.curva(t, (v) => (v - 0.3) * 2.2);
      else cob = R.pontos(t, f, { lpi: 32, ang: 45 });
      if (im.circulo) {   // a imagem da foto era redonda
        const rr = Math.min(box[2], box[3]) / 2, ccx = box[0] + box[2] / 2, ccy = box[1] + box[3] / 2;
        const disco = f.mascara([box[0], box[1], box[2], box[3]], (ctx) => { ctx.beginPath(); ctx.arc(ccx, ccy, rr, 0, Math.PI * 2); ctx.fill(); });
        cob = R.multiplica(cob, disco);
      }
      // imagem na cor de destaque só se o destaque for cor de verdade; destaque cinza deixaria a gravura apagada
      f.aplica(im.cor === 'acento' && vivo(cx.paleta.acento) ? 'M' : 'K', cob, { pb: 'textura' });
      if (!usadas.includes(A)) usadas.push(A);
    });
    cx.artesUsadas = usadas;   // o crédito só leva a gravura que entrou de fato

    // 3) texto. Os blocos grandes da foto recebem o verso (dividido entre eles, como faixa de lambe-lambe);
    // os pequenos recebem informação real do cartaz. O texto da foto nunca é copiado.
    const dentroDe = (t, o) => { const cxT = t.caixa[0] + t.caixa[2] / 2, cyT = t.caixa[1] + t.caixa[3] / 2; return cxT > o.caixa[0] && cxT < o.caixa[0] + o.caixa[2] && cyT > o.caixa[1] && cyT < o.caixa[1] + o.caixa[3]; };
    const sobreForma = (t) => formas.find((o) => o.area > 0.004 && dentroDe(t, o));
    // quanto da caixa do texto a forma cobre de fato (uma mancha recortada cobre pouco, mesmo com a caixa grande)
    const cobertura = (o, t) => {
      const [u, v, w, h] = t.caixa;
      if (o.tipo !== 'mancha' || !o.mascara) { const [a, b, c, d] = o.caixa; return (Math.max(0, Math.min(u + w, a + c) - Math.max(u, a)) * Math.max(0, Math.min(v + h, b + d) - Math.max(v, b))) / (w * h); }
      const { w: mw, h: mh, bits } = o.mascara, [a, b, c, d] = o.caixa; let dentro = 0, tot = 0;
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
        const x = (u + ((i + 0.5) / 8) * w - a) / c, y = (v + ((j + 0.5) / 8) * h - b) / d; tot++;
        if (x >= 0 && y >= 0 && x < 1 && y < 1 && bits[Math.floor(y * mh) * mw + Math.floor(x * mw)] === '1') dentro++;
      }
      return dentro / tot;
    };
    const nota = (t) => t.corpo * Math.sqrt(t.caixa[2]) * (t.peso === 'leve' ? 0.4 : 1) * (t.vazado ? 1.2 : 1);
    const todos = (L.textos || []).map((t) => {
      // letra fina dentro de uma forma chapada: na foto ela era vazada, só não foi lida inteira
      const fo = sobreForma(t);
      return t.peso === 'leve' && fo && !t.vazado ? { ...t, peso: 'medio', vazado: true, fundo: fo.cor === 'tinta' ? 1 : 2, letra: 0 } : t;
    }).sort((p, q) => nota(q) - nota(p));
    let principal = todos.find((t) => t.peso !== 'leve') || todos[0];   // letra fina demais costuma ser engano da leitura
    if (!principal) principal = { ...vaoLivre(L), linhas: 2, alinha: (L.medidas && L.medidas.simetria > 0.7) ? 'centro' : 'esquerda', peso: 'pesado', letra: 1, fundo: 0, vazado: false };
    const grandes = [principal, ...todos.filter((t) => t !== principal && t.peso !== 'leve' && t.corpo >= principal.corpo * 0.45 && t.corpo >= 0.035)].slice(0, 4)
      .sort((p, q) => (p.centro ? p.centro[1] : p.caixa[1]) - (q.centro ? q.centro[1] : q.caixa[1]));
    const pedacos = reparte(cx.linhas, grandes.length);
    grandes.forEach((bl0, k) => {
      let bl = bl0;
      const linhas = pedacos[k] || ['UNDERGROUND TIPO MAGMA'];
      const fonte = fonteDe(est, bl.peso);
      const cor = bl.letra === 2 ? 'M' : 'K';
      const fo = sobreForma(bl);
      // vazado sobre uma terceira cor (meio-tom) ficaria sem contraste: a letra sai em tinta
      if (bl.vazado && fo && fo.cor === 'outra') bl = { ...bl, vazado: false, letra: 1 };
      let cs;
      if (bl.ang !== undefined && bl.centro) {
        // linha inclinada (construtivismo): o verso gira junto
        const comp = bl.comp * CAMPO.w * 1.05, alt = bl.alt * CAMPO.h * 1.12 * Math.max(1, linhas.length * 0.85);
        const b = blocoEm(linhas, fonte, { x: 0, w: comp, topo: 0, hmax: alt, modo: 'igual', alinha: 'centro', vao: 0.06, corpoMax: 80 });
        const ccx = X(bl.centro[0]), ccy = Y(bl.centro[1]);
        cs = T.gira(T.move(T.blocoCmds(b), ccx - comp / 2, ccy - (b.y0 + b.y1) / 2), angMM(bl.ang), ccx, ccy);
        // a linha inclinada não pode passar por cima do bloco reto de baixo: sobe o quanto for preciso
        let sobe = 0;
        for (const o of grandes) {
          if (o === bl0 || o.ang !== undefined) continue;
          const [ox, oy, ow] = caixa(o.caixa);
          if (oy + 1 < ccy) continue;
          for (const c of cs) for (const [px, py] of [[c.x, c.y], [c.x1, c.y1], [c.x2, c.y2]]) if (px !== undefined && px > ox && px < ox + ow) sobe = Math.max(sobe, py - oy + 1.5);
        }
        if (sobe > 0) cs = T.move(cs, 0, -Math.min(sobe, CAMPO.h * 0.15));
      } else {
        const [bx, by, bw, bh] = caixa(bl.caixa);
        const sobra = Math.max(1, linhas.length / Math.max(1, bl.linhas || 1));
        const hmax = Math.min(bh * Math.min(2.2, sobra ** 0.7) * 1.08, CAMPO.h * (grandes.length > 1 ? 0.4 : 0.62));
        const embaixo = by + bh / 2 > CAMPO.y + CAMPO.h * 0.55;
        // a letra não passa muito do tamanho que tinha na foto (um pedaço curto não vira uma letra gigante sozinha)
        const corpoMax = Math.min(90, (1.6 * bl.corpo * CAMPO.h) / 0.7);
        const op = { x: bx, w: Math.max(bw, CAMPO.w * 0.3), hmax, modo: 'igual', alinha: ALINHA[bl.alinha] || 'esq', vao: 0.08, corpoMax };
        if (op.x + op.w > CAMPO.x + CAMPO.w) op.x = CAMPO.x + CAMPO.w - op.w;
        if (est.fonte === 'misto') cs = linhasMisturadas(linhas, op, embaixo ? by + bh : by, embaixo, k);
        else cs = T.blocoCmds(blocoEm(linhas, fonte, embaixo ? { ...op, base: Math.min(by + bh, CAMPO.y + CAMPO.h) } : { ...op, topo: Math.max(by, CAMPO.y) }));
      }
      pinta(cx, cs, bl, bl.vazado ? cor : bl.letra === 2 ? 'M' : 'K', est, false, !!fo && cobertura(fo, bl) >= 0.75);
    });
    // blocos pequenos: faixa, BPM, nome do EP, linha de créditos, chamada. Só onde não cobre imagem nem outro texto.
    const ocupado = [...grandes.map((t) => t.caixa), ...(L.imagens || []).slice(0, 2).map((im) => im.caixa)];
    const cobre = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
    const info = [cx.cab.esq, cx.cab.dir, 'UNDERGROUND TIPO MAGMA', cx.rod.linha, cx.rod.chamada].filter(Boolean).map(T.caixaAlta);
    let k = 0;
    for (const t of todos.filter((q) => !grandes.includes(q) && !q.ang && q.peso !== 'leve').slice(0, 4)) {
      if (ocupado.some((o) => cobre(t.caixa, o) > 0.15 * t.caixa[2] * t.caixa[3])) continue;
      ocupado.push(t.caixa);
      const [bx, by, bw, bh] = caixa(t.caixa);
      const fonteP = est.fonte === 'pixel' ? 'pixel' : ['arqn5', 'arqn7'].includes(est.fonte) ? 'arqn6' : 'mono';
      const tam = Math.max(2.2, Math.min(9, (t.corpo * CAMPO.h) / 0.72));
      const n = Math.max(1, Math.min(t.linhas, 5, Math.floor(bh / (tam * 1.3)) || 1));
      const al = ALINHA[t.alinha] || 'esq';
      const lin = [];
      for (let i = 0; i < n; i++) {
        const txt = info[(k + i) % info.length], tt = Math.min(tam, T.corpoParaLargura(txt, fonteP, Math.max(bw, CAMPO.w * 0.2)));
        const lw = T.largura(txt, fonteP, tt), lx = Math.min(al === 'centro' ? bx + (bw - lw) / 2 : al === 'dir' ? bx + bw - lw : bx, CAMPO.x + CAMPO.w - lw);
        lin.push(...T.cmds(txt, fonteP, tt, Math.max(CAMPO.x, lx), by + tam * 0.75 + i * tam * 1.3));
      }
      k += n;
      pinta(cx, lin, t, t.letra === 2 ? 'M' : 'K', est, true, !!sobreForma(t));
    }
    C.topo(cx, { ...cx.cab, fonte: est.rod });
    C.rodape(cx, { fonte: est.rod });
  },
};

const vivo = (c) => { const v = Array.isArray(c) ? c : typeof c === 'string' && c[0] === '#' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : null; return !v || Math.max(...v) - Math.min(...v) > 60; };
// letra do bloco: as famílias de cartaz (Anton, Big Shoulders, estêncil) mandam; nas grotescas, manda o peso medido
function fonteDe(est, peso) {
  if (est.fonte === 'pixel') return 'pixel';
  if (est.fonte === 'misto') return 'anton';
  if (['anton', 'bsd', 'stencil'].includes(est.fonte)) return peso === 'leve' ? 'arqn7' : est.fonte;
  return peso === 'leve' ? 'arqn5' : 'arqn7';
}
// divide o verso em n pedaços: junta linhas se sobra, corta a linha mais longa num espaço se falta
function reparte(linhas, n) {
  let p = linhas.slice();
  while (p.length < n) {
    let iL = -1, best = 0;
    p.forEach((l, i) => { if (l.includes(' ') && l.length > best) { best = l.length; iL = i; } });
    if (iL < 0) break;
    const l = p[iL], meio = l.length / 2;
    let corte = -1; for (let i = 0; i < l.length; i++) if (l[i] === ' ' && (corte < 0 || Math.abs(i - meio) < Math.abs(corte - meio))) corte = i;
    p.splice(iL, 1, l.slice(0, corte), l.slice(corte + 1));
  }
  if (p.length <= n) return p.map((l) => [l]);
  const out = Array.from({ length: n }, () => []);
  p.forEach((l, i) => out[Math.min(n - 1, Math.floor((i * n) / p.length))].push(l));
  return out;
}
// punk: cada linha numa letra diferente, como recorte
function linhasMisturadas(linhas, { x, w, hmax, alinha }, y, deBaixo, k0 = 0) {
  const fontes = ['anton', 'stencil', 'monob'], out = [], hl = hmax / linhas.length;
  let yy = deBaixo ? y - hmax : y;
  linhas.forEach((l, i) => {
    const b = blocoEm([l], fontes[(i + k0) % 3], { x, w: w * (0.82 + 0.18 * ((i * 7) % 3) / 2), topo: yy, hmax: hl * 0.9, modo: 'igual', alinha, corpoMax: 80 });
    out.push(...T.blocoCmds(b)); yy = b.y1 + hl * 0.12;
  });
  return out;
}
// pinta o texto: vazado (cor do papel num bloco de cor) ou em tinta, com a sombra da riso quando o estilo pede
function pinta(cx, cs, bloco, cor, est, pequeno = false, temForma = false) {
  const f = cx.f;
  if (!cs.length) return;
  if (bloco.vazado) {
    // vaza a letra na forma de baixo; se a forma não foi achada na foto, o bloco de cor nasce aqui
    if (!temForma) {
      const b = T.caixa(cs), m = 2.2;
      const sob = f.mascara([b.x0 - m, b.y0 - m, b.x1 - b.x0 + 2 * m, b.y1 - b.y0 + 2 * m], (ctx) => ctx.fillRect(b.x0 - m, b.y0 - m, b.x1 - b.x0 + 2 * m, b.y1 - b.y0 + 2 * m));
      f.aplica(bloco.fundo === 2 ? 'M' : 'K', sob, { pb: 'chapado' });
    }
    f.apaga(f.mascaraCmds(cs, 0.5, 0));
    return;
  }
  f.apaga(f.mascaraCmds(cs, 0.8, pequeno ? 0.8 : 1.4));   // papel limpo em volta da letra, para ler sobre forma e imagem
  if (!pequeno && ['riso', 'lambe', 'construtivismo', 'psicodelia'].includes(est.id || '')) f.vetor({ cor: cor === 'K' ? 'M' : 'K', cmds: T.move(cs, 1.3, 0.9) });
  f.vetor({ cor, cmds: cs });
}
// sem texto na foto: o maior vão livre entre as formas e as imagens
function vaoLivre(L) {
  const ocup = (y0, y1) => [...(L.formas || []), ...(L.imagens || [])].reduce((s, o) => s + Math.max(0, Math.min(y1, o.caixa[1] + o.caixa[3]) - Math.max(y0, o.caixa[1])) * o.caixa[2], 0);
  const faixas = [[0.02, 0.3], [0.7, 0.98], [0.36, 0.64]];
  faixas.sort((a, b) => ocup(...a) - ocup(...b));
  const [y0, y1] = faixas[0];
  return { caixa: [0.02, y0, 0.96, y1 - y0], corpo: (y1 - y0) / 3 };
}
