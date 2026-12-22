// Imposição: 8 páginas numa folha A4 deitada (grade 4 × 2). Linha de cima de cabeça para baixo: 5 4 3 2; embaixo: 6 7 8 1.
import { PAG, lin, pagina } from './base.js';

// página → [coluna, linha, rotação]
export const GRADE = { 5: [0, 0, 180], 4: [1, 0, 180], 3: [2, 0, 180], 2: [3, 0, 180], 6: [0, 1, 0], 7: [1, 1, 0], 8: [2, 1, 0], 1: [3, 1, 0] };

// converte retângulo da página p (mm) para a folha (mm)
export function paraFolha(p, r) {
  const [c, l, rot] = GRADE[p], W = PAG.W, H = PAG.H;
  if (rot) return { ...r, x: (c + 1) * W - (r.x + (r.w ?? r.lado)), y: (l + 1) * H - (r.y + (r.h ?? r.lado)) };
  return { ...r, x: c * W + r.x, y: l * H + r.y };
}

// pgs: { 1..8: pagina }  → { cv, qrs, cred } ; guias: 'linhas' | 'nenhuma'
export function montaFrente(pgs, { guias = 'linhas' } = {}) {
  const cw = pgs[1].cv.width, ch = pgs[1].cv.height, px = pgs[1].pxmm;
  const cv = document.createElement('canvas'); cv.width = cw * 4; cv.height = ch * 2;
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  const qrs = [], cred = [];
  for (let p = 1; p <= 8; p++) {
    const [c, l, rot] = GRADE[p]; ctx.save();
    if (rot) { ctx.translate((c + 1) * cw, (l + 1) * ch); ctx.rotate(Math.PI); } else ctx.translate(c * cw, l * ch);
    ctx.drawImage(pgs[p].cv, 0, 0); ctx.restore();
    for (const q of pgs[p].qrs) qrs.push({ ...paraFolha(p, q), pagina: p });
    for (const g of pgs[p].cred) cred.push({ ...paraFolha(p, g), pagina: p });
  }
  if (guias !== 'nenhuma') marcas(ctx, cw, ch, px);
  return { cv, qrs, cred, pxmm: px };
}

// guias de dobra (pontilhado) e de corte (traço longo, só nas duas colunas do meio)
function marcas(ctx, cw, ch, px) {
  ctx.save(); ctx.setTransform(px, 0, 0, px, 0, 0); const W = PAG.W, H = PAG.H;
  const ponto = (x1, y1, x2, y2) => lin(ctx, x1, y1, x2, y2, 0.16, [0.5, 0.9], '#000');
  for (let k = 1; k <= 3; k++) ponto(k * W, 5.4, k * W, 2 * H - 5.4);
  ponto(5.4, H, W - 0.3, H); ponto(3 * W + 0.3, H, 4 * W - 5.4, H);
  lin(ctx, W + 0.3, H, 3 * W - 0.3, H, 0.3, [2.6, 1.0], '#000');
  ctx.fillStyle = '#fff'; ctx.fillRect(2 * W - 8.5, H - 1.7, 17, 3.4);
  ctx.fillStyle = '#000'; ctx.font = '22px "IBM Plex Mono"'; ctx.save(); ctx.translate(2 * W, H + 0.55); ctx.scale(0.1, 0.1); ctx.textAlign = 'center';
  ctx.font = '700 22px "IBM Plex Mono"'; ctx.letterSpacing = '4px'; ctx.fillText('CORTE AQUI', 0, 0); ctx.restore();
  ctx.restore();
}

// verso: o pôster ocupa a folha inteira (297 × 210)
export function paginaPoster(pxmm) { return pagina(pxmm, 297, 210); }
