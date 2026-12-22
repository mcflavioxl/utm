// DOBRA.EXE · kit de páginas: o conteúdo fixo das páginas 2–8 (versos, nota, refrão, referências, faixas, jogos, cartaz + PIX) montado a partir de uma "pele".
// A pele (S) entrega o que dá a cara de cada estética: cabeçalho e moldura (S.cab), título (S.tit), janela da gravura (S.janela), marcador numérico (S.num),
// régua (S.regua), rodapé de crédito (S.rodape), fontes e nomes das seções. O kit só cuida de medir e encaixar — nada de conteúdo é inventado aqui:
// versos, notas, citações, faixas, QRs e PIX vêm de dados/.
import { T, P, larg, altP, capH, ret, lin, qr, credito, quebra, descH, PAG } from '../motor/base.js';
import { ajusta, marcaEntrada, empilhaTit } from './comum.js';
import { prancha } from './prancha.js';
import { blocoCartaz } from '../motor/cartaz.js';
import { linhasV, textoV, REF, qrsJogos, EIXOS } from '../dados/conteudo.js';
import { NOTAS } from '../dados/notas.js';
import { FAIXAS, PIX, SEM_PRESSAO, CANAIS } from '../dados/fixos.js';
import { DUR, TEM_TEMPO, mmss } from './tempo.js';

const W = PAG.W;

export function paginas(S) {
  const MI = S.MI, CW = W - 2 * MI, BOT = S.bot ?? 94.2, F = S.fonts, ENT = F.entre ?? 1.27;
  const corpo = (t, w = 600) => ({ f: F.corpo, w: F.corpoW ?? w, i: !!F.corpoI, t, ent: ENT });
  const yIni = (pg, n, nome) => S.cab(pg, n, nome);

  const lista = (c, ids, top, lim, tmax = 3.1, wt = CW - S.indNum, gap = 0.2) => {
    const fim = (tt) => ids.reduce((y, id, i) => { const a = altP(c, textoV(id), wt, corpo(tt)); return i < ids.length - 1 ? y + 2.2 + a + gap : y + Math.max(2.3, 2.2 + a - ENT * tt + 0.7); }, top);
    let t = tmax; while (t > 2.3 && fim(t) > lim) t -= 0.05;
    let y = top; ids.forEach((id, i) => { S.num(c, MI, y - 0.2, i + 1, 2.5); y = P(c, textoV(id), MI + S.indNum, y + 2.2, wt, corpo(t)) + gap; });
    return y;
  };

  return {
    p2(ed, pg) {   // prancha lírica: verso-manchete + traço das vogais, estrofe da letra com rimas, gravura e versos soltos (est/prancha.js)
      const g = ed.g, y0 = yIni(pg, 2, S.nomes.p2);
      prancha(ed, pg, S, { x: MI, y: y0 + 0.4, w: CW, h: BOT - 0.8 - y0 }, { imagem: g.p2 });
      S.rodape(pg, g.p2);
    },
    p3(ed, pg) {
      const c = pg.ctx, g = ed.g, nt = NOTAS[ed.nota], y0 = yIni(pg, 3, S.nomes.p3), [l1, l2] = nt.titulo.split(': ');
      const b = empilhaTit(c, S.tit, l2 ? [l1, l2] : [l1], y0, l2 ? [{ tmax: 12 }, { tmax: 5.2 }] : { tmax: 8 }, 2.0); S.regua(c, b.yb + 1.8);
      const yt = b.yb + 4.0, ht = S.hImg?.p3 ?? 14, rec = S.tira ? S.folha || 0 : 0, xt = MI + rec, wx = CW - 2 * rec;
      const fonte = 'Fonte: ' + nt.fonte, of = { f: F.mono, t: 1.5, ent: 1.2 }, hf = altP(c, fonte, wx, of), yf = BOT + 1.0 - hf - rec * 0.5, y1 = yt + ht + 4.4;
      if (S.tira) S.tira(c, MI, y1 - 2.2, CW, yf + hf - y1 + 2.0, 31 + ed.versao);
      S.janela(pg, g.p3, MI, yt, CW, ht, { foco: [0.5, 0.5], trat: S.tratNota });
      const t = ajusta(c, nt.texto, wx, yf - 1.2 - y1, corpo(2.9), 2.2); P(c, nt.texto, xt, y1 + 1.6, wx, corpo(t)); P(c, fonte, xt, yf, wx, of);
      S.rodape(pg, g.p3);
    },
    p4(ed, pg) {
      const c = pg.ctx, g = ed.g, y0 = yIni(pg, 4, S.nomes.p4); const a = empilhaTit(c, S.tit, linhasV(ed.p4.destaque), y0, { tmax: 13 }, 2.0, S.pauta ? 1.2 : 9);
      const yt = a.yb + 4.0, wt = CW - S.indNum; let ht = S.hImg?.p4 ?? 17, top = yt + ht + 4.4, ids = ed.p4.v.slice(), t = 3.1;
      const alt = (tt) => ids.reduce((u, id) => u + altP(c, textoV(id), wt, corpo(tt)) + 1.4, 0);
      for (;;) { while (t > 2.3 && top + alt(t) > BOT) t -= 0.1; if (top + alt(t) <= BOT || ids.length <= 2) break; ids.pop(); t = 3.1; }
      const falta = top + alt(t) + 1.8 * ids.length - 1.0 - 1.05 * t - (BOT + 0.9); if (falta > 0) { ht = Math.max(8, ht - falta); top = yt + ht + 4.4; }   // o fim real da última linha passou do pé: quem cede é a altura da gravura
      S.janela(pg, g.p4, MI, yt, CW, ht, { foco: [0.5, 0.5], ganho: 0.74 });
      let yy = top; ids.forEach((id, i) => {
        if (S.tira) { const ls = quebra(c, textoV(id), wt, corpo(t)); S.tira(c, MI + S.indNum - 1.3, yy - 1.0, Math.max(...ls.map((l) => larg(c, l, corpo(t)))) + 2.6, 4.6 + (ls.length - 1) * corpo(t).ent * t, ed.versao * 7 + i); }
        S.num(c, MI, yy - 0.2, i + 1, 2.5); yy = P(c, textoV(id), MI + S.indNum, yy + 2.2, wt, corpo(t)) + 1.0; });
      S.rodape(pg, g.p4);
    },
    p5(ed, pg) {
      const c = pg.ctx, g = ed.g, y0 = yIni(pg, 5, S.nomes.p5), ws = S.wRef ?? 20.4;
      S.janela(pg, g.p5, W - MI - ws, y0, ws, ws, { foco: [0.5, 0.5] });
      const wl = CW - ws - 4.6, ls = ['BUSQUE AS', 'REFERÊNCIAS'], oo = S.titF, t = Math.min(7.4, ...ls.map((s) => 10 * wl / larg(c, s, { ...oo, t: 10 }))), cap = capH(c, { ...oo, t });
      const y5 = S.pousa ? S.pousa(y0 + cap, cap) : y0 + cap, y5b = S.pousa ? S.pousa(y5 + cap + 1.6) : y5 + cap + 2.2; ls.forEach((s, i) => T(c, S.cx(s), MI, i ? y5b : y5, { ...oo, t }));
      const yl = Math.max(y5b + 2.0, y0 + ws + 2.4); S.regua(c, yl);
      const rec = S.tira ? S.folha || 0 : 0, mx = MI + rec, wx = CW - 2 * rec, y1 = yl + 2.6 + rec * 0.4, qs = ed.p5.cit.filter((a) => REF(a).q), wq = wx - S.indNum, of = (tt) => ({ f: F.corpo, w: 400, i: !!F.corpoI, t: tt, ent: 1.2 }), om = { f: F.mono, t: 1.42, ent: 1.2 };
      const oa = { f: F.sel, w: F.selW ?? 700, t: 1.45, sp: 0.05 }, ofn = { f: F.mono, t: 1.3 }, junto = (a) => larg(c, a, oa) + 1.6 + larg(c, REF(a).f, ofn) <= wq;
      const hq = (a, tt) => altP(c, '“' + REF(a).q + '”', wq, of(tt)) + 2.2 + (junto(a) ? 3.2 : 5.3), cab = 2.9;
      const rotulos = (sel) => [['LER', (a) => REF(a).e !== 'som', 7], ['OUVIR', (a) => REF(a).e === 'som', 5]].map(([r, ok, n]) => { const l = [...qs.filter((a) => !sel.includes(a)), ...ed.p5.cred].filter(ok); return l.length ? r + ': ' + l.slice(0, n).join(' · ') : ''; }).filter(Boolean);
      const alt = (sel, tt) => sel.reduce((u, a) => u + hq(a, tt), 0) + new Set(sel.map((a) => REF(a).e)).size * cab + rotulos(sel).reduce((u, s) => u + altP(c, s, wx, om) + 1.1, 0) + 0.6;
      // cabe tudo? se não, diminui o corpo e depois tira citações do eixo mais cheio (fica pelo menos uma de cada eixo)
      // a lista já vem em rodízio de eixos (motor/compositor.js): tira do fim até caber; depois agrupa por eixo para mostrar
      const LIM = BOT + rec * 0.2; let sel = qs.slice(), tq = 2.6; while (tq > 2.2 && y1 + alt(sel, tq) > LIM) tq -= 0.05;
      while (sel.length > 1 && y1 + alt(sel, tq) > LIM) sel.pop();
      const ord = ['luta', 'militancia', 'literatura', 'ciencia', 'som']; sel = sel.map((a, i) => [a, i]).sort((x, z) => ord.indexOf(REF(x[0]).e) - ord.indexOf(REF(z[0]).e) || x[1] - z[1]).map((x) => x[0]);
      if (S.tira) S.tira(c, MI, y1 - 1.6, CW, alt(sel, tq) + 2.2, 57 + ed.versao);
      let y = y1, eixo = null, num = 0;
      sel.forEach((a) => {
        const r = REF(a);
        if (r.e !== eixo) { eixo = r.e; const rot = EIXOS[r.e] || '', or = { f: F.sel, w: F.selW ?? 700, t: 1.32, sp: 0.14 }; T(c, rot, mx, y + 1.1, or); lin(c, mx + larg(c, rot, or) + 1.6, y + 0.65, mx + wx, y + 0.65, 0.1, [0.4, 0.8]); y += cab; }
        S.num(c, mx, y - 0.2, ++num, 2.5); y = P(c, '“' + r.q + '”', mx + S.indNum, y + 2.2, wq, of(tq));
        T(c, a, mx + S.indNum, y + 0.4, oa);
        if (junto(a)) { T(c, r.f, mx + S.indNum + larg(c, a, oa) + 1.6, y + 0.4, ofn); y += 1.2 + 2.0; } else { T(c, r.f, mx + S.indNum, y + 2.5, ofn); y += 1.2 + 4.1; }
      });
      rotulos(sel).forEach((s) => { y = P(c, s, mx, y + 0.9, wx, om) - om.t * om.ent + 1.9; });
      S.rodape(pg, g.p5);
    },
    p6(ed, pg) {
      const c = pg.ctx, g = ed.g, y0 = yIni(pg, 6, S.nomes.p6), ws = 9.8, xs = W - MI - ws;
      S.janela(pg, g.p6, xs, y0, ws, ws, { foco: [0.5, 0.5], disco: true });
      const wl = CW - ws - 5, ls = S.nomes.p6t;
      const b = empilhaTit(c, S.tit, ls, y0, { tmax: 6.0, w_: wl }, 1.5);
      let ya = Math.max(b.yb, y0 + ws) + 3.2; S.regua(c, ya - 1.8);
      // S.alt6 = altura total da lista (padrão 32,4 mm); S.pitMax6 = altura máxima de cada faixa (disco de poucas faixas respira mais); S.sub6 = segunda linha de cada faixa quando a lista é comprida (no lugar do desenho S.faixa)
      const nF = FAIXAS.length, PA = S.pauta, naPauta = PA && !S.alt6 && nF <= 7; let A6 = Math.min(S.alt6 ?? 6 * 5.4, (S.lim6 ?? 99) - 18.7 - (S.legenda6 ? 4.0 : 2.4) - ya); if (naPauta) { ya = PA.y0 + Math.ceil((ya + 2.0 - PA.y0) / PA.passo) * PA.passo - 2.55; A6 = nF * PA.passo; }   // caderno: até 7 nomes, um por linha da pauta; com 8, a lista vai numa folha colada
      const rec = S.tira && !naPauta ? S.folha || 0 : 0, mx = MI + rec, xR = W - MI - rec, pit = naPauta ? PA.passo : S.alt6 || S.pitMax6 ? Math.min(S.pitMax6 ?? 5.4, A6 / nF) : Math.min(5.4 * Math.min(1, 6 / nF), A6 / nF), gx = mx + (S.gx6 ?? 25.4), wn = gx - mx - 5.0;
      const oi = { f: F.mono, t: 1.5 }, sub = !!S.sub6, aDireita = (pit < 5 || sub) && FAIXAS.some((f) => f.info), wi = aDireita ? Math.min(24, Math.max(...FAIXAS.map((f) => larg(c, (f.info || '').toUpperCase(), oi)))) + 1.4 : 0, gw = xR - gx - wi, wnm = sub ? CW - 3.6 - wi - 1 : wn;
      if (S.tempo6 && TEM_TEMPO) { const yt = listaTempo(c, S, F.mono, MI, CW, ya, S.legTempo); canais6(pg, F.mono, MI, CW, yt, 15.4, !!S.tira); S.rodape(pg, g.p6, 98.0, 1.35); return; }
      const cabe6 = (f) => 10 * wnm / larg(c, S.cx(f.t), { ...S.titF, w: S.titF.w, t: 10 }), igual6 = S.uni6 ? Math.min(...FAIXAS.map(cabe6)) : 1e9;   // S.uni6: todos os nomes no mesmo corpo
      if (rec) S.tira(c, MI, ya - 1.0, CW, A6 + 1.0, 71 + ed.versao);
      FAIXAS.forEach((f, i) => {
        const y = ya + i * pit; S.num(c, mx, y, f.n, 2.5);
        const nm = S.cx(f.t), t = Math.min((S.nameT6 ?? 3.1) * (sub ? 1 : pit / 5.4), cabe6(f), igual6);
        T(c, nm, mx + 3.6, y + 2.2, { ...S.titF, t: Math.max(1.8, t) }); if (pit >= 5 && !sub) T(c, f.bpm ? f.bpm + ' BPM' : f.tipo === 'instrumental' ? 'INSTRUMENTAL' : (f.info || '').toUpperCase(), mx + 3.6, y + Math.min(S.dyInfo6 ?? 4.35, pit - 1.0), { f: F.mono, t: 1.5 });
        if (aDireita && f.info) { const inf = f.info.toUpperCase(); T(c, inf, xR, y + 2.2, { ...oi, t: Math.min(1.5, 1.5 * (wi - 1.4) / larg(c, inf, oi)), a: 'r' }); }
        if (sub) { S.sub6(c, MI + 3.6, y + (S.dySub6 ?? 4.05), CW - 3.6, f, i); } else if (S.faixa) S.faixa(c, gx, y - 0.1, gw, 4.2 * pit / 5.4, f, i); else for (let x = gx; x < gx + gw; x += 1.4) ret(c, x, y + 2.0, 0.4, 0.4, { f: '#000' });
        if (i < nF - 1 && !S.semLinha6 && !naPauta) lin(c, mx, y + pit - 0.6, xR, y + pit - 0.6, 0.1, [0.4, 0.8]);
      });
      const yc = ya + A6 - 0.2, yq = yc + 2.4, q = 15.4, gq = (CW - 3 * q) / 2;
      if (S.legenda6) P(c, S.legenda6, MI, yc + 1.8, CW, { f: F.mono, t: 1.3, ent: 1.2 });
      const yq2 = S.legenda6 ? yc + 4.0 : yq;
      CANAIS.forEach((cn, i) => { const x = MI + i * (q + gq); qr(pg, cn.url, x, yq2, q, { qz: 1.3 }); if (S.tira) ret(c, x - 1.0, yq2 + q + 1.8, q + 2.0, 2.4, { f: '#fff' }); T(c, cn.verbo + ' · ' + cn.nome, x + q / 2, yq2 + q + 3.5, { f: F.mono, t: 1.5, a: 'c' }); });
      S.rodape(pg, g.p6, 98.0, 1.35);
    },
    p7(ed, pg) {
      const c = pg.ctx, y0 = yIni(pg, 7, S.nomes.p7), a = S.tit(c, S.nomes.p7t, y0, { tmax: 6.0 }); S.regua(c, a.yb + 1.7);
      const qs = qrsJogos(ed.versao), q = S.qJogos ?? 16.2, gx = (CW - 3 * q) / 2, ya = a.yb + 4.2, dy = S.dyJogos ?? 22.1;
      const rot = qs.map((j, i) => (i < 8 ? j.nome : 'Entrada')), tl = Math.min(1.95, ...rot.map((s) => 10 * (q - 2.0) / larg(c, s, { f: F.corpo, w: 600, t: 10 })));
      qs.forEach((j, i) => {
        const x = MI + (i % 3) * (q + gx), y = ya + Math.floor(i / 3) * dy; qr(pg, j.url, x, y, q, { qz: 1.5 }); if (i === 8) marcaEntrada(c, x, y, q, Math.max(1.1, Math.min(1.7, dy - q - 3.55 - 0.9)));
        if (S.tira) ret(c, x - 0.3, y + q + 1.4, q + 0.6, 3.0, { f: '#fff' });   // no caderno, o rótulo datilografado tem papel branco atrás
        S.num(c, x, y + q + 1.9, i < 8 ? i + 1 : '·', 2.0); T(c, rot[i], x + 2.8, y + q + 3.55, { f: F.corpo, w: 600, i: !!F.corpoI, t: tl });
      });
    },
    p8(ed, pg) {
      const c = pg.ctx, g = ed.g, p = ed.p8, y0 = yIni(pg, 8, S.nomes.p8), a = S.tit(c, S.nomes.p8t, y0 - 2.0, { tmax: 5.8 }), ry = a.yb + (a.o && !S.pauta ? Math.max(1.4, Math.min(2.6, descH(c, a.s, a.o) + 0.7)) : 1.4); S.regua(c, ry);   // perna de p ou cedilha não encosta na régua
      T(c, PIX.banner, MI, ry + 2.9, { f: F.sel, w: F.selW ?? 700, t: 1.45, sp: 0.03 }); T(c, PIX.arroba, W - MI, ry + 2.9, { f: F.mono, t: 1.9, a: 'r' });
      const yk = ry + 4.8, hk = 23.6;
      blocoCartaz(pg, { tit: { ...S.titF, caps: true, tmax: 5.6 }, corpo: { f: F.corpo, w: 600 }, mono: F.mono, cap: { f: F.mono, w: 400 }, pad: S.padCartaz ?? 1.5, lado: S.ladoCartaz ?? 14.8, qz: 1.2, imgW: 11.4, minTexto: 19, legenda: credito(g.p8), pe: S.peCartaz,
        quadro: (c_, x_, y_, w_, h_) => S.quadro(c_, x_, y_, w_, h_), imagem: (x_, y_, w_, h_) => S.janela(pg, g.p8, x_ + 0.8, y_ + 0.8, w_ - 1.6, h_ - 1.6, { foco: [0.5, 0.45] }) }, ed, MI, yk, CW, hk);
      const ns = [1, 4, 16], pit = 6.6, rx = S.tira ? 1.3 : 0, yr = yk + hk + 1.8 + (S.tira ? 0.9 : 0);
      const tR = Math.min(6.0, 6.0 * (15.7 - rx) / larg(c, 'R$ 5', { ...S.titF, t: 6.0 }));   // letra larga (pixel) não entra debaixo da barra
      if (S.tira) S.tira(c, MI, yr - 1.0, CW, 3 * pit + 0.5, 83 + ed.versao);   // caderno: a tabela do Pix também é papel colado
      [1, 2, 5].forEach((v, i) => {
        const yy = yr + i * pit; T(c, 'R$ ' + v, MI + rx, yy + 4.8, { ...S.titF, t: tR }); T(c, p.pix[i], W - MI - rx, yy + 2.1, { f: F.corpo, w: 600, i: !!F.corpoI, t: 2.6, a: 'r' });
        S.barra(c, MI + 17.0, yy + 2.9, CW - 17.0 - rx, 2.2, ns[i]); if (i < 2) lin(c, MI + rx, yy + pit - 0.6, W - MI - rx, yy + pit - 0.6, 0.1, [0.4, 0.8]);
      });
      const yc = yr + 3 * pit + 0.4, hc = 14.8; S.chave(c, MI, yc, CW, hc, SEM_PRESSAO(p.fim));
    },
  };
}

// peças que várias peles usam
// lista de faixas dos discos com minutagem: na primeira linha o nome, o desenho do tempo na linguagem da estética (S.tempo6) e a duração; na segunda, a entrada e as participações
export function listaTempo(c, S, mono, MI, CW, ya, leg, lim = 93.4) {
  const n = FAIXAS.length, PA = S.pauta || null, F6 = S.titLista || S.titF, alt = Math.min(36.4, lim - 18.9 - (leg ? 3.2 : 1.6) - ya), pt = PA ? PA.passo : Math.min(6.6, alt / n);
  const larg17 = Math.max(...FAIXAS.map((f) => larg(c, S.cx(f.t), { ...F6, t: 1.7 }))), dx = Math.max(S.dxTempo ?? 31.5, Math.min(38, larg17 + 5.4)), wn = dx - 5.0, tn = Math.min(3.4, pt * 0.56), hd = Math.min(3.6, pt - 2.15), oi = { f: mono, t: 1.3 };
  if (PA) ya = PA.y0 + Math.ceil((ya + 2.4 - PA.y0) / PA.passo) * PA.passo - 2.5;   // caderno: o nome pousa na linha da pauta
  FAIXAS.forEach((f, i) => {
    const y = ya + i * pt, inf = (f.info || '').toUpperCase(), cp = capH(c, { ...F6, t: tn }), t = Math.min(tn, 10 * wn / larg(c, S.cx(f.t), { ...F6, t: 10 }));
    const yb = y + (PA ? 2.1 : Math.max(cp + 0.1, (hd + cp) / 2)); S.num(c, MI, PA ? y - 0.4 : Math.max(y - 0.35, yb - cp / 2 - 1.25), f.n, 2.5); T(c, S.cx(f.t), MI + 3.6, yb, { ...F6, t: Math.max(1.7, t) });
    T(c, inf, MI + 3.6, y + (PA ? 4.1 : pt - 0.95), { ...oi, t: Math.min(1.3, 1.3 * (CW - 3.6) / larg(c, inf, oi)) });
    T(c, DUR[i] ? mmss(DUR[i]) : 'fim', MI + CW, y + hd / 2 + 0.55, { f: mono, t: 1.5, a: 'r' }); S.tempo6(c, MI + dx, y, CW - dx - 5.4, hd, f, i);
    if (i < n - 1 && !PA) lin(c, MI, y + pt - 0.6, MI + CW, y + pt - 0.6, 0.1, [0.4, 0.8]);
  });
  const yc = ya + n * pt; if (leg) P(c, leg, MI, yc + (PA ? 1.6 : 1.2), CW, { f: mono, t: 1.3, ent: 1.2 });
  return yc + (leg ? 3.2 : 1.6);
}
// os três canais (ouvir, assistir, seguir) embaixo da lista
export function canais6(pg, mono, MI, CW, y, q = 15.4, branco = false) { const c = pg.ctx, gq = (CW - 3 * q) / 2; CANAIS.forEach((cn, i) => { const x = MI + i * (q + gq); qr(pg, cn.url, x, y, q, { qz: 1.3 }); if (branco) ret(c, x - 1.0, y + q + 1.8, q + 2.0, 2.4, { f: '#fff' }); T(c, cn.verbo + ' · ' + cn.nome, x + q / 2, y + q + 3.5, { f: mono, t: 1.5, a: 'c' }); }); }
export function hachura(c, x, y, w, h, passo = 1.2, ang = Math.PI / 4, lw = 0.2) {   // listras diagonais recortadas no retângulo
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = '#000'; c.lineWidth = lw; c.beginPath();
  const d = Math.hypot(w, h), cx = x + w / 2, cy = y + h / 2, ca = Math.cos(ang), sa = Math.sin(ang);
  for (let k = -d; k <= d; k += passo) { c.moveTo(cx + k * (-sa) - d * ca, cy + k * ca - d * sa); c.lineTo(cx + k * (-sa) + d * ca, cy + k * ca + d * sa); }
  c.stroke(); c.restore();
}
export function codigoBarras(c, x, y, w, h, semente = 1) {   // barras decorativas (não codificam nada)
  let s = semente >>> 0 || 1; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  let xx = x; while (xx < x + w - 0.3) { const bw = 0.25 + Math.floor(r() * 3) * 0.28; if (r() > 0.34) ret(c, xx, y, Math.min(bw, x + w - xx), h, { f: '#000' }); xx += bw + 0.25 + Math.floor(r() * 2) * 0.28; }
}
