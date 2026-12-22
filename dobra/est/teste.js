import { pagina, T, P, Tfit, ret, lin, circ, gravura, qr, credito, PAG } from '../motor/base.js';
export default {
  desenha(ed, pxmm) {
    const pgs = {};
    for (let p = 1; p <= 8; p++) {
      const pg = pagina(pxmm), c = pg.ctx; pgs[p] = pg;
      ret(c, 5, 5, PAG.W - 10, PAG.H - 10, { s: '#000', lw: 0.4 });
      T(c, 'PÁGINA ' + p, PAG.W / 2, 12, { f: 'IM Fell French Canon', t: 5, a: 'c', sp: 0.1 });
      P(c, 'Encruzilhada ensina pelo avesso, Currículo da rua fermentando insurreição — teste de parágrafo justificado com várias palavras para quebrar.', 7, 20, 60, { f: 'IM Fell English', t: 3, just: true });
      const tp = ['pontos', 'linhas', 'limiar', 'bayer'][p % 4];
      gravura(pg, 'hooke-formiga', 7, 40, 28, 40, { trat: tp, lpi: 50 });
      gravura(pg, 'hooke-cortica', 38, 40, 28, 28, { trat: 'pontos', mask: 'circ', foco: [0.5, 0.35], zoom: 1.2 });
      T(c, tp + ' · ' + credito('hooke-formiga'), 7, 84, { f: 'IM Fell English', t: 2, i: true });
      if (p === 7) qr(pg, 'https://mcflavioxl.github.io/utm/aglutina/?utm_campaign=zine-v99', 40, 72, 17, { qz: 2 });
    }
    const poster = pagina(pxmm, 297, 210);
    Tfit(poster.ctx, 'RAP DE ADULTO', 20, 80, 257, { f: 'IM Fell French Canon', i: true });
    return { pgs, poster };
  },
};
