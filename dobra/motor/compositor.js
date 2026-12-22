// Orquestra uma edição: carrega gravuras, chama a estética, impõe a folha e confere os QRs.
import { defineFoco, carregaGravuras, pagina } from './base.js';
import { montaFrente } from './imposicao.js';
import { qrsJogos, REFERENCIAS, ORDEM_EIXOS } from '../dados/conteudo.js';
import { enche } from './enche.js';
import { ligaEscala, moldaPoster } from './moldaposter.js';

export const ESTETICAS = {
  micrografia: () => import('../est/micrografia.js'),
  sismograma: () => import('../est/sismograma.js'),
  ladrilho: () => import('../est/ladrilho.js'),
  arcanos: () => import('../est/arcanos.js'),
  sequenciador: () => import('../est/sequenciador.js'),
  biosseguranca: () => import('../est/biosseguranca.js'),
  sondagem: () => import('../est/sondagem.js'),
  bula: () => import('../est/bula.js'),
  sessao: () => import('../est/sessao.js'),
  caderno: () => import('../est/caderno.js'),
  cianotipia: () => import('../est/cianotipia.js'),
  boletim: () => import('../est/boletim.js'),
  carta: () => import('../est/carta.js'),
  cartilha: () => import('../est/cartilha.js'),
  tabela: () => import('../est/tabela.js'),
  tawantinsuyu: () => import('../est/tawantinsuyu.js'),
  // exclusivas da coleção retroativa (motor/exclusivas.js diz de qual obra é cada uma)
  gato: () => import('../est/gato.js'),
  audiometria: () => import('../est/audiometria.js'),
  esporada: () => import('../est/esporada.js'),
  comanda: () => import('../est/comanda.js'),
  mancha: () => import('../est/mancha.js'),
  mimeografo: () => import('../est/mimeografo.js'),
  vidro: () => import('../est/vidro.js'),
  mare: () => import('../est/mare.js'),
  custom: () => import('../est/custom.js'),
  teste: () => import('../est/teste.js'),
};

// citações: só quem tem texto no banco vira citação (o resto passa para os créditos)
export function prepara(ed) {
  if (!ed || !ed.p5) return ed;
  const R = new Map(REFERENCIAS.map((r) => [r.a, r])), cit = (ed.p5.cit || []).filter((a) => R.has(a));
  // ordem em rodízio (luta, militância, literatura, ciência, hip-hop, luta…): página que só cabe três citações mostra uma de cada eixo
  const fila = ORDEM_EIXOS.map((e) => cit.filter((a) => R.get(a).q && R.get(a).e === e)), comQ = [];
  for (let k = 0; fila.some((f) => f.length > k); k++) fila.forEach((f) => { if (f[k]) comQ.push(f[k]); });
  const cred = [...new Set([...cit.filter((a) => !R.get(a).q), ...(ed.p5.cred || [])])].filter((a) => !comQ.includes(a));
  return { ...ed, p5: { ...ed.p5, cit: comQ, cred } };
}

export function idsGravuras(ed) { return [...new Set(Object.values(ed.g || {}).flat())].filter(Boolean); }

// pxmm = px por mm (300 dpi = 11.811)
// a impressora doméstica não cobre as bordas: apaga a faixa de 5 mm nas bordas externas da folha (frente e verso)
export function limpaMargem(cv, pxmm, mm = 5) {
  if (!mm) return; const c = cv.getContext('2d'), m = Math.ceil(mm * pxmm); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff';
  c.fillRect(0, 0, cv.width, m); c.fillRect(0, cv.height - m, cv.width, m); c.fillRect(0, 0, m, cv.height); c.fillRect(cv.width - m, 0, m, cv.height); c.restore();
}

// as estéticas esperam o campo g.poster de jeitos diferentes: uma gravura (maioria) ou quatro (Arcanos)
export function vista(ed, nome) {
  const arr = [].concat(ed.g.poster || []).filter(Boolean);
  if (nome === 'arcanos') { const todos = [...new Set([...arr, ...['capa', 'p2', 'p3', 'p4', 'p5', 'p6', 'p8'].map((k) => ed.g[k])].filter(Boolean))]; return { ...ed, g: { ...ed.g, poster: todos.slice(0, 4) } }; }
  return { ...ed, g: { ...ed.g, poster: arr[0] } };
}

export async function renderEdicao(ed, { pxmm = 300 / 25.4, guias = 'linhas', margem = 5 } = {}) {
  ed = prepara(ed);
  const nomeP = ed.estetica_poster || ed.estetica, est = (await ESTETICAS[ed.estetica]()).default, estP = nomeP === ed.estetica ? est : (await ESTETICAS[nomeP]()).default;
  await carregaGravuras(idsGravuras(ed));
  defineFoco(ed.foco);
  // anel do pôster: o desenho do pôster sai encolhido e o anel em volta recebe moldura, frisos, emblemas e a ficha do EP (ed.anel === false desliga)
  const anel = ed.anel !== false; let a, poster;
  try {
    ligaEscala(anel); a = est.desenha({ ...vista(ed, ed.estetica), _pxmm: pxmm }, pxmm);
    poster = nomeP === ed.estetica ? a.poster : estP.desenha({ ...vista(ed, nomeP), estilo: ed.estilo_poster || ed.estilo, _pxmm: pxmm }, pxmm).poster;
  } finally { ligaEscala(false); }
  const pgs = a.pgs; let infoAnel = null; if (anel && poster.esc) infoAnel = moldaPoster(poster, ed, nomeP);
  const enchimento = enche(pgs, poster, ed, { nomePaginas: ed.estetica, nomePoster: nomeP, debug: !!ed.debugVazios });
  const frente = montaFrente(pgs, { guias }); limpaMargem(frente.cv, pxmm, margem); limpaMargem(poster.cv, pxmm, margem);
  const urls = [...frente.qrs, ...poster.qrs].map((q) => q.url), rep = urls.filter((u, i) => urls.indexOf(u) !== i);
  if (rep.length) console.warn('QR repetido na zine:', rep);
  return { frente, poster, pgs, qrs: [...frente.qrs, ...poster.qrs.map((q) => ({ ...q, pagina: 'poster' }))], cred: frente.cred, repetidos: rep, enchimento, anel: infoAnel };
}
export { pagina, qrsJogos };
