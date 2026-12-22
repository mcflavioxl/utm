// SORTEAR: monta uma edição inteira só com o que existe nos bancos (versos, citações, notas, gravuras). Nada é inventado.
import { rng } from './semente.js';
import { ACERVO } from '../dados/acervo.js';
import { VERSOS, REFERENCIAS } from '../dados/conteudo.js';
import { NOTAS } from '../dados/notas.js';
import { EDICOES, APROVADAS } from '../dados/edicoes.js';
import { estrofesLivres } from '../dados/letra.js';
import { PADRAO, OPCOES } from '../est/custom.js';
import { daObra } from './exclusivas.js';

export const ESTETICAS_NOMES = { ...Object.fromEntries(Object.entries(daObra).map(([k, e]) => [k, e.nome])), micrografia: 'Micrografia', sismograma: 'Sismograma', ladrilho: 'Ladrilho', arcanos: 'Arcanos', sequenciador: 'Sequenciador', biosseguranca: 'Biossegurança', sondagem: 'Sondagem', bula: 'Bula', sessao: 'Sessão de áudio', caderno: 'Caderno de rimas', cianotipia: 'Cianotipia sonora', boletim: 'Boletim', carta: 'Carta', cartilha: 'Cartilha', tabela: 'Tabela periódica', tawantinsuyu: 'Tawantinsuyu sonoro', custom: 'Estilo próprio' };
// nomes que já foram aprovados nas edições anteriores (créditos "Também:"); qualquer outro nome é texto livre e o validador avisa
export const CREDENCIADOS = [...new Set(APROVADAS.flatMap((e) => (e.p5 && e.p5.cred) || []))];
const PIX_DE = Object.fromEntries(APROVADAS.map((e) => [e.estetica, { pix: e.p8.pix, fim: e.p8.fim }]));
const PIX_BANCO = Object.values(PIX_DE);

export function estiloAleatorio(R) {
  const pick = (a) => a[Math.floor(R() * a.length)];
  return { ...PADRAO, titulo: pick(OPCOES.titulo), texto: pick(OPCOES.texto), mono: pick(OPCOES.mono), moldura: pick(OPCOES.moldura), ornamento: pick(OPCOES.ornamento), tratamento: pick(['pontos', 'pontos', 'linhas', 'bayer', 'xerox']),
    lpi: Math.round(36 + R() * 28), pix: +(0.45 + R() * 0.3).toFixed(2), ganho: +(0.78 + R() * 0.17).toFixed(2), mascara: pick(['ret', 'ret', 'arco', 'circ', 'rr', 'octo']), alinha: pick(OPCOES.alinha), faixa: pick(OPCOES.faixa),
    espessura: +(0.3 + R() * 0.3).toFixed(2), caixa: R() < 0.75 ? 1 : 0 };
}

export function sorteia({ semente = (Date.now() % 90000) + 1000, estetica = null, versao = 20, nome = null } = {}) {
  const R = rng(semente), pick = (a) => a[Math.floor(R() * a.length)], emb = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const est = estetica || pick(Object.keys(ESTETICAS_NOMES)), ed = { versao, nome: nome || ESTETICAS_NOMES[est] + ' ' + semente, estetica: est, semente };
  if (est === 'custom') ed.estilo = estiloAleatorio(R);
  // gravuras: sem repetir, placas grandes com menos tinta
  const livres = emb(ACERVO.filter((a) => !a.excluir)), usadas = new Set(), tira = (ok) => { const a = livres.find((x) => !usadas.has(x.id) && ok(x)) || livres.find((x) => !usadas.has(x.id)); usadas.add(a.id); return a.id; };
  const vert = (a) => a.h / a.w >= 1.0, hori = (a) => a.w / a.h >= 1.1, leve = (a) => a.tinta <= 0.72;
  ed.g = { capa: tira((a) => vert(a) && leve(a)), p2: tira(() => true), p3: tira(() => true), p4: tira(vert), p5: tira(() => true), p6: tira(() => true), p8: tira(vert) };
  ed.g.poster = est === 'arcanos' ? [tira((a) => vert(a) && leve(a)), tira(vert), tira(vert), tira(vert)] : tira((a) => hori(a) && leve(a));
  // versos (ids do banco), sem repetir
  const vs = emb(VERSOS), curto = vs.find((v) => v.t.length <= 26), usados = new Set(), pega = (n) => { const r = vs.filter((v) => !usados.has(v.id)).slice(0, n); r.forEach((v) => usados.add(v.id)); return r.map((v) => v.id); };
  usados.add(curto.id); ed.p2 = pega(6); ed.p4 = { destaque: curto.id, v: pega(4) }; ed.poster = { v: pega(3) };
  // citações e créditos
  // citações: só referências com texto no banco, duas de luta, duas de militância e duas de literatura; o resto entra como crédito
  const eixo = (e, n) => emb(REFERENCIAS.filter((r) => r.q && r.e === e).map((r) => r.a)).slice(0, n), cit = [...eixo('luta', 2), ...eixo('militancia', 2), ...eixo('literatura', 2)];
  const credLit = emb(REFERENCIAS.filter((r) => !r.q && r.e === 'literatura').map((r) => r.a)).slice(0, 1);
  ed.p5 = { cit, cred: [...credLit, ...emb(CREDENCIADOS.filter((n) => !cit.includes(n) && !credLit.includes(n))).slice(0, 4)] };
  // estrofe da página 2: versos seguidos da letra que não repetem nenhum verso da edição
  { const ls = estrofesLivres(ed); if (ls.length) ed.estrofe = pick(ls).id; }
  ed.nota = pick(Object.keys(NOTAS));
  ed.p8 = { ...(PIX_DE[est] || pick(PIX_BANCO)) }; ed.p8.pix = ed.p8.pix.slice();
  return ed;
}
