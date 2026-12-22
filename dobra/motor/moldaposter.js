// DOBRA.EXE · anel do pôster. O desenho de cada estética é encolhido (ESCALA_POSTER, vetorial) e o anel livre em volta recebe:
// moldura na margem de segurança, friso no alto, séries de emblemas desenhados nas duas laterais e, embaixo, a "ficha" do EP
// com dados reais (faixas e andamentos, os oito jogos, referências da edição). Nada aqui é inventado: tudo vem de dados/.
import { mao } from './mao.js';
import { T, larg, capH, lin, poli, rr, setEscalaPoster } from './base.js';
import { rng } from './semente.js';
import { moldura, RECUO, ornato } from './ornatos.js';
import { ESTILOS2 } from './ornatos2.js';
import { serie, losango } from './emblemas.js';
import { temaDe } from './enche.js';
import { FAIXAS, JOGOS, TITULO, COLETIVO, LUGAR } from '../dados/fixos.js';

export const ESC = 0.88, OY = 7.5;
const VX = 6.3, VY = 6.3; // a moldura fica a 6,3 mm da borda da folha (a impressora não cobre os 5 primeiros)

// liga a escala do pôster (ox centraliza na horizontal; oy deixa o anel de baixo maior, onde mora a ficha)
export function ligaEscala(ligar = true) { if (ligar) setEscalaPoster(ESC, (297 - 297 * ESC) / 2, OY); else setEscalaPoster(1, 0, 0); }

// caixa de tinta (mm) do desenho já escalado: o que a estética de fato imprimiu
export function caixaDeTinta(pg, lim = 215) {
  const { cv, W, H } = pg, d = pg.ctx.getImageData(0, 0, cv.width, cv.height).data, sx = cv.width / W, sy = cv.height / H; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let py = 0; py < cv.height; py += 2) for (let px = 0; px < cv.width; px += 2) if (d[(py * cv.width + px) * 4] < lim) { if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
  return { x0: x0 / sx, y0: y0 / sy, x1: (x1 + 2) / sx, y1: (y1 + 2) / sy };
}

// estilo do anel por estética: moldura, friso do alto, estilo das etiquetas da ficha
const ESTILOS = {
  micrografia: { mold: 'dupla', friso: 'fila', rot: 'sub', lw: 0.2, romano: true }, // Fell em caixa alta fica mais legível no redondo que no itálico
  sismograma: { mold: 'canto', friso: 'sismo', rot: 'tarja', lw: 0.22 },
  ladrilho: { mold: 'grossa', friso: 'dentes', rot: 'tarja', lw: 0.3 },
  arcanos: { mold: 'dupla', friso: 'losangos', rot: 'rombo', lw: 0.2 },
  sequenciador: { mold: 'tela', friso: 'leds', rot: 'caixa', lw: 0.22 },
  biosseguranca: { mold: 'grossa', friso: 'dentes', rot: 'tarja', lw: 0.3 },
  sondagem: { mold: 'canto', friso: 'basalto', rot: 'tarja', lw: 0.22 },
  bula: { mold: 'fina', friso: 'fila', rot: 'sub', lw: 0.2, romano: true },
  sessao: { mold: 'fina', friso: 'espectro', rot: 'caixa', lw: 0.2 },
  caderno: { mold: 'fina', friso: 'ondas', rot: 'sub', lw: 0.26 },
  cianotipia: { mold: 'canto', friso: 'sismo', rot: 'tarja', lw: 0.22 },
  boletim: { mold: 'dupla', friso: 'fila', rot: 'tarja', lw: 0.22 },
  carta: { mold: 'fina', friso: 'ondas', rot: 'sub', lw: 0.22 },
  cartilha: { mold: 'grossa', friso: 'dentes', rot: 'caixa', lw: 0.26 },
  tabela: { mold: 'canto', friso: 'dentes', rot: 'caixa', lw: 0.24 },
  tawantinsuyu: { mold: 'grossa', friso: 'dentes', rot: 'tarja', lw: 0.26 },
  ...ESTILOS2,   // estéticas exclusivas da coleção retroativa
};

const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const capital = (s) => s.toUpperCase();
// linhas da ficha (texto verdadeiro): faixas com andamento só onde a letra informa
export function textoFaixas(curto) { return FAIXAS.map((f) => `${f.r} ${capital(f.t)}${curto ? '' : f.bpm ? ' ' + f.bpm + ' bpm' : f.anos && !f.t.includes(f.anos) ? ' ' + f.anos : ''}`).join(' · '); }
export function textoJogos() { return JOGOS.map((j) => j.nome).join(' · '); }
export function textoRefs(ed) {
  const cit = (ed.p5?.cit || []), tb = (ed.p5?.cred || []);
  return { busque: cit.join(' · '), tambem: tb.join(' · ') };
}

// ajusta o corpo para caber nas n linhas da largura w, quebrando só entre itens separados por " · " (a linha nunca começa com o ponto); devolve {ls, t}
function encaixa(c, texto, w, nl, o, tmax, tmin) {
  const itens = texto.split(' · ');
  for (let t = tmax; t >= tmin - 1e-6; t -= 0.05) {
    const ls = []; let linha = '', ok = true;
    for (const it of itens) {
      if (larg(c, it, { ...o, t }) > w) { ok = false; break; }
      const q = linha ? linha + ' · ' + it : it;
      if (linha && larg(c, q, { ...o, t }) > w) { ls.push(linha); linha = it; } else linha = q;
    }
    if (!ok) continue; ls.push(linha); if (ls.length <= nl) return { ls, t };
  }
  return null;
}

function rotulo(c, tipo, txt, x, y, tema, lw) {
  const o = { f: tema.mono, w: 700, t: 1.55, sp: 0.1 }, w = larg(c, txt, o);
  if (tipo === 'tarja' || tipo === 'caixa') {
    const pw = w + 2.4, ph = 2.9; if (tipo === 'caixa') { rr(c, x, y - 2.1, pw, ph, 0.7); c.fillStyle = '#000'; c.fill(); } else { c.fillStyle = '#000'; c.fillRect(x, y - 2.1, pw, ph); }
    T(c, txt, x + 1.2, y, { ...o, c: '#fff' }); return pw;
  }
  if (tipo === 'rombo') { losango(c, x + 0.7, y - 0.65, 0.65); T(c, txt, x + 2.1, y, { ...o, f: tema.titulo.f, w: 700, t: 1.7, sp: 0.12 }); return w + 2.1; }
  T(c, txt, x, y, o); lin(c, x, y + 0.7, x + w, y + 0.7, lw * 0.7); return w;
}

// ───────────────────────── o anel ─────────────────────────
export function moldaPoster(pg, ed, nomeEst) {
  const c = pg.ctx, tema = temaDe(nomeEst || ed.estetica, ed), est = ESTILOS[nomeEst] || ESTILOS.micrografia, sx = pg.cv.width / pg.W, sy = pg.cv.height / pg.H;
  if (pg.esc) c.restore(); // tira o recorte e a escala postos por pagina() para o desenho encolhido
  c.setTransform(sx, 0, 0, sy, 0, 0); c.fillStyle = '#000'; c.strokeStyle = '#000'; c.lineJoin = 'miter'; c.setLineDash([]); pg.pxmm = sx; pg.paraPapel = true;
  // as coordenadas guardadas durante o desenho (créditos, QRs) estavam no espaço do desenho: passam para o papel
  const { s, ox, oy } = pg.esc || { s: 1, ox: 0, oy: 0 };
  pg.cred = pg.cred.map((g) => ({ ...g, x: ox + g.x * s, y: oy + g.y * s, w: g.w * s, h: g.h * s }));
  pg.qrs = pg.qrs.map((q) => ({ ...q, x: ox + q.x * s, y: oy + q.y * s, lado: q.lado * s, qz: q.qz * s }));
  pg.esc = null;   // daqui em diante vale o papel: sem isto, a gravura do preenchimento saía deslocada da moldura dela
  const bb = caixaDeTinta(pg), lw = est.lw, r = rng(((ed.semente || 1) >>> 0) * 17 + 5), rec = RECUO[est.mold] ?? 0.8;
  const X0 = VX + rec + 0.2, X1 = pg.W - VX - rec - 0.2, Y0 = VY + rec + 0.2, Y1 = pg.H - VY - rec - 0.2, gap = 1.7;
  const cm = tema.mao === false ? c : mao(c, ((ed.semente || 1) >>> 0) * 31 + 7, { ...(tema.mao || {}), tremor: (tema.mao?.tremor ?? 0.05) * 1.5 });
  moldura(cm, VX, VY, pg.W - 2 * VX, pg.H - 2 * VY, est.mold, lw);
  const info = { caixa: bb, esq: null, dir: null, ficha: null };

  // friso do alto (se couber): entre a moldura e o desenho
  const hTop = bb.y0 - gap - Y0;
  let yLat0 = Y0;
  if (hTop >= 2.2) {
    const h = Math.min(3.2, hTop); lin(c, X0, Y0, X1, Y0, lw * 0.8); lin(c, X0, Y0 + h, X1, Y0 + h, lw * 0.8);
    ornato(est.friso, cm, X0 + 1, Y0 + 0.35, X1 - X0 - 2, h - 0.7, r, { lw: lw * 0.85 }); yLat0 = Y0 + h + 1.6;
  }

  // ficha de baixo
  const yFicha0 = bb.y1 + gap, hFicha = Y1 - yFicha0; let yLat1 = Y1;
  if (hFicha >= 7.5) {
    const xa = X0 + 1, xb = X1 - 1, cols = 3, gut = 5, cw = (xb - xa - gut * (cols - 1)) / cols, yTop = yFicha0 + 0.4;
    lin(c, X0, yFicha0 - 0.1, X1, yFicha0 - 0.1, lw * 0.8);
    const { busque, tambem } = textoRefs(ed), txtRef = [busque, tambem && 'TAMBÉM: ' + tambem].filter(Boolean).join(' · ');
    const corpo = { f: tema.corpo.f, w: Math.max(tema.corpo.w || 400, 500), i: est.romano ? false : !!tema.corpo.i };
    const blocos = [[FAIXAS.some((f) => f.bpm) ? 'FAIXAS E ANDAMENTO' : FAIXAS.some((f) => f.anos) ? 'FAIXAS E LINHAGEM' : 'FAIXAS', textoFaixas()], ['OS OITO JOGOS · QR NA FRENTE DA FOLHA', textoJogos()], ['BUSQUE AS REFERÊNCIAS', txtRef || `${TITULO} · ${COLETIVO} · ${LUGAR}`]];
    const nl = hFicha >= 12.4 ? 3 : 2;
    blocos.forEach(([rot, txt], i) => {
      const x = xa + i * (cw + gut); if (i) lin(c, x - gut / 2, yTop, x - gut / 2, Y1 - 0.6, lw * 0.6, [0.4, 0.6]);
      const w0 = rotulo(c, est.rot, rot, x, yTop + 2.0, tema, lw), fit = encaixa(c, txt, cw, nl, corpo, est.tFicha ?? 2.5, 1.7) || encaixa(c, txt, cw, nl + 1, corpo, 1.75, 1.45) || (i === 0 ? encaixa(c, textoFaixas(true), cw, nl, corpo, 2.5, 1.4) : null);
      if (!fit) return; const ent = fit.t * 1.25; fit.ls.forEach((l, k) => T(c, l, x, yTop + 2.0 + 3.3 + k * ent, { ...corpo, t: fit.t }));
      void w0;
    });
    yLat1 = yFicha0 - 1.5; info.ficha = { y0: yFicha0, h: hFicha, linhas: nl };
  }

  // laterais: séries de emblemas entre o friso e a ficha
  const wEsq = bb.x0 - gap - X0, wDir = X1 - (bb.x1 + gap);
  if (wEsq >= 8.5 && yLat1 - yLat0 > 30) { serie(cm, X0, yLat0, wEsq, yLat1 - yLat0, nomeEst || ed.estetica, rng(r.int(1, 1e6)), { lw: lw * 0.95, ordem: 'ida' }); info.esq = { w: wEsq }; }
  if (wDir >= 8.5 && yLat1 - yLat0 > 30) { serie(cm, bb.x1 + gap, yLat0, wDir, yLat1 - yLat0, nomeEst || ed.estetica, rng(r.int(1, 1e6)), { lw: lw * 0.95, ordem: 'volta' }); info.dir = { w: wDir }; }
  pg.anel = info; return info;
}
