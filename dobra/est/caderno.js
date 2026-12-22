// V24 · CADERNO DE RIMAS — o zine é um caderno de letrista: pauta, margem, furos de espiral, bordas rasgadas, fita crepe, números riscados à mão e tracinhos de contagem.
import { DUR, MAIOR, INI, TEM_TEMPO } from './tempo.js';
import { pagina, T, P, larg, capH, quebra, ret, lin, circ, poli, rrect, gravura, credito, campo, PAG } from '../motor/base.js';
import { rng, fbm } from '../motor/semente.js';
import { mao } from '../motor/mao.js';
import { paginas } from './kit.js';
import { textoV } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, T1, T2, FORMATO_MIN, ANO_R } from '../dados/fixos.js';

const EL = 'Special Elite', CG = 'Covered By Your Grace', RB = 'Reenie Beanie', W = PAG.W, H = PAG.H, MI = 10.4, CW = W - 2 * MI;
const XER = { trat: 'xerox', nivel: 0.52, suave: 0.09, sujeira: 0.14 };

const rasgada = (sem, amp = 0.55) => (ctx, w, h, pxmm) => {           // máscara de borda rasgada (px)
  const r = rng(sem), a = amp * pxmm, passo = 1.1 * pxmm; ctx.beginPath(); let x = 0, y = 0; ctx.moveTo(a, a);
  for (x = a; x < w - a; x += passo) ctx.lineTo(x, a * r() * 1.4); for (y = a; y < h - a; y += passo) ctx.lineTo(w - a * r() * 1.4, y);
  for (x = w - a; x > a; x -= passo) ctx.lineTo(x, h - a * r() * 1.4); for (y = h - a; y > a; y -= passo) ctx.lineTo(a * r() * 1.4, y); ctx.closePath();
};
function fita(c, x, y, w, h, rot, sem) {                                // fita crepe: pontas serrilhadas, riscada a lápis
  const r = rng(sem), m = mao(c, sem, { tremor: 0.05 }); c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot); c.beginPath(); c.moveTo(-w / 2, -h / 2);
  c.lineTo(w / 2, -h / 2); for (let k = 0; k < 5; k++) c.lineTo(w / 2 - (k % 2 ? 0 : 0.9), -h / 2 + (k + 1) * h / 5); c.lineTo(-w / 2, h / 2); for (let k = 4; k >= 0; k--) c.lineTo(-w / 2 + (k % 2 ? 0 : 0.9), -h / 2 + k * h / 5); c.closePath();
  c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#000'; c.lineWidth = 0.22; c.stroke(); for (let k = 0; k < 6; k++) { m.lineWidth = 0.1; m.strokeStyle = '#000'; m.beginPath(); m.moveTo(-w / 2 + 1 + r() * 2, -h / 2 + 0.6 + k * h / 7); m.lineTo(w / 2 - 1 - r() * 2, -h / 2 + 0.6 + k * h / 7 + (r() - 0.5) * 0.4); m.stroke(); } c.restore();
}
function contagem(c0, x, y, n, h, sem, lw = 0.28) {                     // tracinhos de contagem: quatro em pé e o quinto riscando
  const c = mao(c0, sem, { tremor: 0.05, pressao: 0.3 }); c.strokeStyle = '#000'; c.lineWidth = lw; let xx = x;
  for (let i = 0; i < n; i++) { const g = i % 5; if (g === 4) { c.beginPath(); c.moveTo(xx - 4 * 1.3 - 0.5, y + h * 0.78); c.lineTo(xx - 0.2, y + h * 0.18); c.stroke(); xx += 1.9; } else { c.beginPath(); c.moveTo(xx, y); c.lineTo(xx + (g % 2 ? 0.1 : -0.1), y + h); c.stroke(); xx += 1.3; } }
  return xx;
}
function sublinhado(c0, x1, x2, y, sem, lw = 0.5) {
  const c = mao(c0, sem, { tremor: 0.12, pressao: 0.4 }); c.strokeStyle = '#000'; c.lineWidth = lw; c.beginPath(); c.moveTo(x1, y); const n = 8; for (let i = 1; i <= n; i++) c.lineTo(x1 + (x2 - x1) * i / n, y + Math.sin(i * 1.7 + sem) * 0.35); c.stroke();
}
function papel(pg, n, sem) {                                            // pauta, margem e furos
  const c = pg.ctx, m = mao(c, sem + n, { tremor: 0.06 });
  for (let y = 25.5; y < 97; y += 5.2) lin(c, 5.6, y, W - 5.6, y, 0.09);
  m.strokeStyle = '#000'; m.lineWidth = 0.32; m.beginPath(); m.moveTo(MI - 1.4, 5.8); m.lineTo(MI - 1.4, H - 5.8); m.stroke(); m.lineWidth = 0.16; m.beginPath(); m.moveTo(MI - 0.7, 5.8); m.lineTo(MI - 0.7, H - 5.8); m.stroke();
  for (let y = 12.5; y < H - 8; y += 12.5) { furo(c, m, 7.6, y, 1.05); }
}
function furo(c, m, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); m.strokeStyle = '#000'; m.lineWidth = 0.34; m.beginPath(); m.arc(x, y, r, -0.4, Math.PI * 2 - 0.15); m.stroke(); }
function numeroMao(c, x, y, n, s) { const m = mao(c, 3 + n * 7 + (x * 3 | 0), { tremor: 0.08, pressao: 0.4 }); m.strokeStyle = '#000'; m.lineWidth = 0.3; m.beginPath(); m.arc(x + s / 2, y + s / 2, s / 2 + 0.2, 0, Math.PI * 2); m.stroke(); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: CG, t: s * 1.05 }) / 2, { f: CG, t: s * 1.05, a: 'c' }); }

function tira(c, x, y, w, h, sem) {                                      // papel datilografado, cortado na tesoura e colado: tapa a pauta atrás do texto batido à máquina
  const r = rng(sem), j = () => (r() - 0.5) * 0.7, m = mao(c, sem, { tremor: 0.03, pressao: 0.25 }), q = [[x + j() * 0.6, y + j()], [x + w * 0.55, y + j() * 0.7], [x + w + j() * 0.6, y + j()], [x + w + j() * 0.6, y + h + j()], [x + w * 0.4, y + h + j() * 0.7], [x + j() * 0.6, y + h + j()]];
  poli(c, q, { f: '#fff' }); m.strokeStyle = '#000'; m.lineWidth = 0.17; m.beginPath(); q.forEach(([a, b], i) => (i ? m.lineTo(a, b) : m.moveTo(a, b))); m.closePath(); m.stroke();
}

const PAUTA = { y0: 25.5, passo: 5.2 }, pousa = (yb, cap = 0) => {   // cap > 0: primeira linha da página, sobe para a linha de cima se o alto da letra não encostar no cabeçalho; sem cap: linha seguinte, nunca sobe
  let k = cap ? Math.max(0, Math.floor((yb + 0.4 - PAUTA.y0) / PAUTA.passo)) : Math.ceil((yb - 0.15 - PAUTA.y0) / PAUTA.passo); if (cap && PAUTA.y0 + k * PAUTA.passo - cap < 17.0) k++;
  return PAUTA.y0 + k * PAUTA.passo - 0.35;
};
const S = {
  MI, bot: 93.4, indNum: 5.0, folha: 1.7, tira, pauta: PAUTA, numW: 3.5, wRef: 17.0, titF: { f: CG, w: 400 }, cx: (s) => s, hImg: { p2: 16, p3: 13, p4: 16 }, nameT6: 2.8,
  fonts: { corpo: EL, corpoW: 400, mono: EL, sel: CG, selW: 400, entre: 1.3 },
  nomes: { p2: 'versos', p2t: 'Primeiras rimas', p3: 'anotação', p4: 'refrão', p5: 'referências', p6: 'lista de faixas', p6t: ['Lista de faixas'], p7: 'jogos', p7t: 'Oito jogos + entrada', p8: 'por último', p8t: 'Por último' },
  cab(pg, n, nome) {
    const c = pg.ctx, sem = 2400 + n * 13; papel(pg, n, sem); T(c, 'caderno de rimas · pág. ' + n, W - MI, 11.4, { f: EL, t: 1.6, a: 'r' });
    const m = mao(c, sem, { tremor: 0.08, pressao: 0.35 }); m.strokeStyle = '#000'; m.lineWidth = 0.4; m.beginPath(); m.moveTo(MI, 14.2); m.lineTo(MI + 24, 14.0); m.stroke();
    T(c, nome, MI, 11.4, { f: CG, t: 4.6 }); return 22.0;
  },
  tit(c, s, ytop, o = {}) {
    const oo = { f: CG, w: 400 }, ww = o.w_ || CW, t = Math.min((o.tmax || 10) * 1.25, 10 * ww / larg(c, s, { ...oo, t: 10 })), cap = capH(c, { ...oo, t }), yb = pousa(ytop + cap, ytop < 22.6 ? cap : 0);
    T(c, s, MI, yb, { ...oo, t }); return { t, cap, yb, s: s, o: { ...oo, t } };
  },
  pousa,
  regua(c, y) { sublinhado(c, MI, W - MI, y + 0.2, 9 + (y * 10 | 0), 0.45); },
  num(c, x, y, n, s = 2.5) { numeroMao(c, x, y, n, s); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx, sem = 77 + (x * 5 + y * 3 | 0); if (o.disco) { gravura(pg, id, x, y, w, h, { ...XER, foco: [0.5, 0.5], mask: rasgada(sem, 0.35) }); return; }
    gravura(pg, id, x, y, w, h, { ...XER, ...o, mask: rasgada(sem) }); if (w > 24) { fita(c, x - 1.6, y - 1.2, 8, 2.8, -0.5, sem); fita(c, x + w - 6.4, y + h - 1.6, 8, 2.8, -0.4, sem + 1); }
  },
  quadro(c, x, y, w, h) { ret(c, x, y, w, h, { f: '#fff' }); const m = mao(c, 5 + (x | 0), { tremor: 0.1, pressao: 0.35 }); m.strokeStyle = '#000'; m.lineWidth = 0.5; m.strokeRect(x, y, w, h); m.lineWidth = 0.22; m.strokeRect(x + 0.7, y + 0.8, w - 1.4, h - 1.6); },
  barra(c, x, y, w, h, n) { contagem(c, x + 1, y + 0.2, n, h + 0.3, 31 + n, 0.34); },
  chave(c, x, y, w, h, fim) {
    const r = rng(9); c.save(); c.beginPath(); c.moveTo(x, y + 0.6); for (let i = 1; i <= 20; i++) c.lineTo(x + w * i / 20, y + r() * 1.0); c.lineTo(x + w, y + h - 0.6); for (let i = 19; i >= 0; i--) c.lineTo(x + w * i / 20, y + h - r() * 1.0); c.closePath(); c.fillStyle = '#000'; c.fill(); c.restore();
    T(c, 'chave pix · celular', x + w / 2, y + 3.3, { f: EL, t: 1.6, a: 'c', c: '#fff' }); T(c, PIX.chave, x + w / 2, y + 8.9, { f: CG, t: 6.4, a: 'c', c: '#fff' }); P(c, fim, x + 1.5, y + 11.2, w - 3, { f: EL, t: 1.55, a: 'c', eq: true, ent: 1.2, c: '#fff' });
  },
  rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.4, (CW + 2) / larg(c, s, { f: EL, t: 1 })); T(c, s, W / 2, 98.4, { f: EL, t, a: 'c' }); },
  tempo6(c, x, y, w, h, f, i) { if (DUR[i]) contagem(c, x + 0.3, y + 0.2, Math.round(DUR[i] / 15), h - 0.4, 300 + i, 0.26); else for (let k = 0; k < 3; k++) circ(c, x + 0.8 + k * 1.2, y + h * 0.7, 0.22, { f: '#000' }); },
  legTempo: 'cada risco, 15 segundos de faixa',
  faixa(c, x, y, w, h, f, i) { if (f.bpm) contagem(c, x + 0.5, y + 0.6, Math.round(f.bpm / 10), h - 1.2, 200 + i, 0.26); },
};
const K = paginas(S);

function capa(ed, pg) {                                                 // capa de caderno: fundo marmorizado preto + etiqueta branca
  const c = pg.ctx, g = ed.g, sem = ed.semente;
  campo(pg, 5.6, 5.6, W - 11.2, H - 11.2, (x, y) => { const q = fbm(x * 0.07, y * 0.07, sem, 3), v = Math.abs(Math.sin(q * 16 + x * 0.05)); return v < 0.34 ? 0 : 1; }, { trat: 'limiar', nivel: 0.5, suave: 0.04, fundo: false });
  const lx = 11, ly = 22, lw = W - 22, lh = 56; const m = mao(c, sem, { tremor: 0.1, pressao: 0.3 }); ret(c, lx, ly, lw, lh, { f: '#fff' }); m.strokeStyle = '#000'; m.lineWidth = 0.7; m.strokeRect(lx, ly, lw, lh); m.lineWidth = 0.25; m.strokeRect(lx + 1, ly + 1, lw - 2, lh - 2);
  T(c, COLETIVO.toUpperCase() + ' · ' + ANO_R, lx + lw / 2, ly + 6.4, { f: EL, t: 1.7, a: 'c' }); const o = { f: EL, w: 400 }, t = Math.min(6.0, 10 * (lw - 6) / larg(c, T1, { ...o, t: 10 }));
  T(c, T1, lx + lw / 2, ly + 16.6, { ...o, t, a: 'c' }); T(c, T2, lx + lw / 2, ly + 16.6 + t * 1.15, { ...o, t, a: 'c' }); sublinhado(c, lx + 6, lx + lw - 6, ly + 16.6 + t * 1.15 + 2.4, sem, 0.55);
  T(c, 'caderno de rimas', lx + lw / 2, ly + 41.0, { f: CG, t: 7.6, a: 'c' }); T(c, 'nome:  rap de adulto', lx + 5, ly + 51.0, { f: RB, t: 4.6 }); lin(c, lx + 5, ly + 52.4, lx + lw - 5, ly + 52.4, 0.2);
  fita(c, lx - 2, ly - 1.4, 11, 3.2, -0.55, sem); fita(c, lx + lw - 9, ly + lh - 1.6, 11, 3.2, -0.45, sem + 3);
  const cr = credito(g.capa); ret(c, 5.6, 81, W - 11.2, H - 81, { f: '#fff' }); m.lineWidth = 0.5; m.beginPath(); m.moveTo(5.6, 81); for (let i = 1; i <= 24; i++) m.lineTo(5.6 + (W - 11.2) * i / 24, 81 + Math.sin(i * 2.3) * 0.35); m.stroke();
  T(c, FORMATO_MIN, 11, 87.0, { f: RB, t: 3.4 }); T(c, LUGAR.toUpperCase(), W - 11, 86.6, { f: EL, t: 1.15, a: 'r' }); gravura(pg, g.capa, 11, 88.4, W - 22, 7.4, { ...XER, mask: rasgada(sem + 5, 0.3), foco: [0.5, 0.5] }); T(c, cr, W / 2, 97.9, { f: EL, t: Math.min(1.3, (CW) / larg(c, cr, { f: EL, t: 1 })), a: 'c' });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, sem = ed.semente, m = mao(c, sem, { tremor: 0.1, pressao: 0.35 });
  for (let y = 36; y < 200; y += 8.4) lin(c, 12, y, 285, y, 0.1); m.strokeStyle = '#000'; [[34, 0.45], [35.1, 0.2]].forEach(([x, lw]) => { m.lineWidth = lw; m.beginPath(); m.moveTo(x, 12); m.lineTo(x + 0.2, 199); m.stroke(); }); m.lineWidth = 0.45; [[162, 0.45], [163.1, 0.2]].forEach(([x, lw]) => { m.lineWidth = lw; m.beginPath(); m.moveTo(x, 12); m.lineTo(x, 199); m.stroke(); });
  for (let y = 18; y < 196; y += 12) { circ(c, 148.5, y, 1.8, { f: '#fff', s: '#000', lw: 0.45 }); m.lineWidth = 0.8; m.beginPath(); m.moveTo(140, y - 1.2); m.quadraticCurveTo(148.5, y + 2.2, 157, y - 1.2); m.stroke(); }
  for (let y = 18; y < 196; y += 12) furo(c, m, 22, y, 2.0);
  T(c, 'rap de adulto', 40, 30, { f: CG, t: 20 }); sublinhado(c, 40, 140, 34, sem + 1, 0.9); const ix = 40, iy = 44, iw = 98, ih = 92; gravura(pg, id, ix, iy, iw, ih, { ...XER, mask: rasgada(sem + 2, 0.7), foco: [0.5, 0.5] }); fita(c, ix - 4, iy - 3, 20, 6, -0.45, sem + 4); fita(c, ix + iw - 16, iy + ih - 3, 20, 6, -0.4, sem + 6);
  T(c, credito(id), ix, iy + ih + 5.2, { f: EL, t: 2.1 }); const vy = iy + ih + 14, PASSO = 8.4, linhaDe = (yy) => 36 + Math.ceil((yy - 36) / PASSO) * PASSO;   // a letra de mão pousa na pauta do pôster
  let yv = linhaDe(vy + 2); const LV = vs.map((v) => { let t = 9.6; while (t > 6 && quebra(c, textoV(v), 97, { f: RB, t }).length > 2) t -= 0.1; const [a, b] = quebra(c, textoV(v), 97, { f: RB, t }); return { t, v: textoV(v), n: b && larg(c, textoV(v), { f: RB, t: 7.4 }) <= 97 ? 1 : b ? 2 : 1, a }; });
  LV.forEach(({ t, v, n }) => { const tt = n === 1 ? Math.min(9.6, 10 * 97 / larg(c, v, { f: RB, t: 10 })) : t; m.lineWidth = 0.5; m.beginPath(); m.moveTo(ix - 4.1, yv - 2.0); m.lineTo(ix - 2.3, yv - 2.2); m.stroke(); quebra(c, v, 97.5, { f: RB, t: tt }).forEach((l, k) => T(c, l, ix, yv - 0.7 + k * PASSO, { f: RB, t: tt })); yv += n * PASSO; });
  if (!vs.length) T(c, POSTER.carimbo, ix, vy + 8, { f: CG, t: 10 });
  const lx = 176; T(c, 'a lista', lx, 30, { f: CG, t: 12 }); sublinhado(c, lx, lx + 80, 34, sem + 8, 0.8);
  POSTER.ordem.forEach((fr, i) => { const y = 52.8 + i * 3 * PASSO, s = fr.toLowerCase(), t1 = 10 * 93 / larg(c, s, { f: CG, t: 10 }); let tf = Math.min(12.4, t1); if (tf < 9.0) { tf = 9.0; while (tf > 5 && quebra(c, s, 93, { f: CG, t: tf }).length > 2) tf -= 0.1; } numeroMao(c, lx, y - 7.6, i + 1, 9); quebra(c, s, 93.5, { f: CG, t: tf }).forEach((l, k) => T(c, l, lx + 14, y - 0.8 + k * PASSO, { f: CG, t: tf })); if (i < 3) sublinhado(c, lx + 14, lx + 106, y + 12.6, sem + 20 + i, 0.3); });
  const sx = 190, sy = 164; c.save(); c.translate(sx + 42, sy + 17); c.rotate(-0.1); const sm = mao(c, sem + 40, { tremor: 0.08 }); sm.strokeStyle = '#000'; sm.lineWidth = 1.1; sm.strokeRect(-42, -17, 84, 34); sm.lineWidth = 0.4; sm.strokeRect(-40, -15, 80, 30);
  const o = { f: EL, w: 400 }; T(c, T1, 0, -3.4, { ...o, t: 9.4, a: 'c' }); T(c, T2, 0, 9.2, { ...o, t: 9.4, a: 'c' }); c.restore(); void RB;
  return pg;
}

export default {
  id: 'caderno', nome: 'Caderno de Rimas',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
void poli; void rrect;
