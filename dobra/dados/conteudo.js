// Acesso ao conteúdo: versos, referências, jogos e canais de cada edição.
import { VERSOS } from './versos.js';
import { REFERENCIAS } from './referencias.js';
import { JOGOS, HUB, CANAIS, urlJogo, BASE } from './fixos.js';
export { VERSOS, REFERENCIAS };

const MV = new Map(VERSOS.map((v) => [v.id, v]));
export const V = (id) => { const v = MV.get(id); if (!v) throw new Error('verso inexistente: ' + id); return v; };
// verso em linhas (quebras originais) ou numa linha só
export const linhasV = (id) => V(id).t.split(' / ');
export const textoV = (id) => V(id).t.replace(/ \/ /g, ' ');
export const EIXOS = { luta: 'LUTA', militancia: 'MILITÂNCIA', literatura: 'LITERATURA', ciencia: 'CIÊNCIA', som: 'HIP-HOP' };
export const ORDEM_EIXOS = ['luta', 'militancia', 'literatura', 'ciencia', 'som'];
// fonte + eixo, para as estéticas que não agrupam por eixo (som/hip-hop não leva rótulo)
export const fonteRef = (r) => r.f + (r.e && r.e !== 'som' ? ' · ' + EIXOS[r.e].toLowerCase() : '');
export const REF = (a) => { const r = REFERENCIAS.find((x) => x.a === a); if (!r) throw new Error('referência inexistente: ' + a); return r; };
import { OBRA } from './obra.js';
export const FAIXA_DE = (OBRA && OBRA.faixaDe) || { nac: 2, galactus: 3, utm: 4, irmandade: 6 };

// os 9 QRs da página de jogos (8 jogos + entrada), sem repetição
export function qrsJogos(versao) {
  return [...JOGOS.map((j) => ({ ...j, url: urlJogo(j, versao) })), { ...HUB, url: urlJogo(HUB, versao), faixa: 0 }];
}
export const qrsCanais = () => CANAIS;
export { BASE };
