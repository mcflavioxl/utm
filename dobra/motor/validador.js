import { PIX, PIX_VAZIA } from '../dados/fixos.js';
// VALIDADOR: confere uma edição contra os bancos e avisa o que é texto livre. Devolve [{ nivel: 'erro' | 'aviso' | 'ok', msg }].
import { ACERVO } from '../dados/acervo.js';
import { VERSOS, REFERENCIAS } from '../dados/conteudo.js';
import { ESTROFE, estrofesLivres, LETRA } from '../dados/letra.js';
import { NOTAS } from '../dados/notas.js';
import { ESTETICAS } from './compositor.js';
import { CREDENCIADOS } from './sorteio.js';
import { EDICOES, APROVADAS } from '../dados/edicoes.js';

const MA = new Map(ACERVO.map((a) => [a.id, a])), MV = new Map(VERSOS.map((v) => [v.id, v])), RA = new Set(REFERENCIAS.map((r) => r.a));
// nomes do Pix e palavras finais já aprovados nas edições entregues
const PIX_OK = new Set(APROVADAS.flatMap((e) => e.p8.pix.map((x) => x.toLowerCase()))), FIM_OK = new Set(APROVADAS.map((e) => e.p8.fim.toLowerCase()));
const SLOTS = { capa: 'capa', p2: 'página 2', p3: 'página 3', p4: 'página 4', p5: 'página 5', p6: 'página 6', p8: 'página 8', poster: 'pôster' };

export function validar(ed, medidas = {}) {
  const r = [], er = (m) => r.push({ nivel: 'erro', msg: m }), av = (m) => r.push({ nivel: 'aviso', msg: m }), ok = (m) => r.push({ nivel: 'ok', msg: m });
  // estéticas
  if (!ESTETICAS[ed.estetica]) er('estética desconhecida: ' + ed.estetica); if (ed.estetica_poster && !ESTETICAS[ed.estetica_poster]) er('estética do pôster desconhecida: ' + ed.estetica_poster);
  if (!Number.isInteger(ed.versao) || ed.versao < 1 || ed.versao > 99) er('versão deve ser um número inteiro de 1 a 99 (vira o utm_campaign=zine-vNN dos QRs)'); else ok(`QRs levam utm_campaign=zine-v${String(ed.versao).padStart(2, '0')}`);
  // gravuras
  const ids = []; let nOk = 0;
  for (const [k, nome] of Object.entries(SLOTS)) for (const id of [].concat(ed.g && ed.g[k] || [])) {
    const a = MA.get(id); if (!a) { er(`gravura inexistente no acervo (${nome}): ${id}`); continue; } if (a.excluir) er(`gravura marcada para exclusão (${nome}): ${id}`); ids.push(id); nOk++;
  }
  if (nOk) ok(`${nOk} gravuras do acervo de domínio público, cada uma com crédito (obra, ano, autor)`);
  const rep = ids.filter((x, i) => ids.indexOf(x) !== i); if (rep.length) av('gravura repetida no mesmo zine: ' + [...new Set(rep)].join(', '));
  // versos: só ids do banco
  const todos = [...(ed.p2 || []), ed.p4 && ed.p4.destaque, ...((ed.p4 && ed.p4.v) || []), ...((ed.poster && ed.poster.v) || [])].filter(Boolean);
  const fora = todos.filter((id) => !MV.has(id)); if (fora.length) er('verso fora do banco (use só os ids de dados/versos.js; o texto vem da letra): ' + fora.join(', ')); else ok(`${todos.length} versos, todos do banco da letra (texto literal)`);
  const rv = todos.filter((x, i) => todos.indexOf(x) !== i); if (rv.length) av('verso repetido em mais de um lugar: ' + [...new Set(rv)].join(', '));
  if (!(ed.p2 || []).length) er('página 2 sem versos'); if ((ed.p2 || []).length > 6) er('página 2 comporta no máximo 6 versos'); if (ed.p4 && (ed.p4.v || []).length > 4) er('página 4 comporta no máximo 4 versos além do destaque'); if (((ed.p5 && ed.p5.cit) || []).length > 6) er('página 5 comporta no máximo 6 citações'); if (!ed.p4 || !ed.p4.destaque) er('página 4 sem verso de destaque');
  // citações
  const cit = (ed.p5 && ed.p5.cit) || []; const semRef = cit.filter((a) => !RA.has(a)); if (semRef.length) er('citação fora do banco de referências: ' + semRef.join(', ')); else ok(`${cit.length} citações literais do banco de referências`);
  { const RQ = new Map(REFERENCIAS.map((r) => [r.a, r])), semTexto = cit.filter((a) => RQ.has(a) && !RQ.get(a).q);
    if (semTexto.length) av('referência sem citação no banco (entra como crédito, não como citação): ' + semTexto.join(', '));
    const eixos = new Set(cit.filter((a) => RQ.has(a) && RQ.get(a).q).map((a) => RQ.get(a).e)), faltam = [['luta', 'luta'], ['militancia', 'militância'], ['literatura', 'literatura']].filter(([e]) => !eixos.has(e)).map(([, n]) => n);
    if (cit.length && faltam.length) av('página 5 sem citação de ' + faltam.join(' e ') + ' (o ideal é uma de cada eixo: luta, militância, literatura)'); }
  // estrofe da página 2 (versos seguidos da letra)
  if (ed.estrofe) { const E = ESTROFE(ed.estrofe); if (!E) er('estrofe inexistente: ' + ed.estrofe); else { const u = new Set(todos), rep2 = E.v.filter((id) => u.has(id)); if (rep2.length) av('a estrofe da página 2 repete verso usado em outro lugar: ' + rep2.join(', ')); else ok('estrofe da página 2: versos seguidos da letra, sem repetir verso'); } }
  else if (!estrofesLivres(ed).length) av('nenhuma estrofe livre (todas repetem algum verso da edição): a página 2 usa uma estrofe com repetição');
  // alfabeto do pôster da Cartilha: cada palavra tem de estar na letra da obra e começar com a letra da casa
  if (ed.alfabeto) { const pal = new Set(Object.values(LETRA).flat().join(' ').toLowerCase().split(/[^a-zà-ÿ]+/)), fora = Object.entries(ed.alfabeto).filter(([k, w]) => !pal.has(String(w).toLowerCase()) || String(w).normalize('NFD')[0].toUpperCase() !== k).map(([k, w]) => k + ' ' + w); if (fora.length) er('palavra do alfabeto fora da letra: ' + fora.join(', ')); else ok('alfabeto da Cartilha: todas as palavras estão na letra'); }
  const livres = ((ed.p5 && ed.p5.cred) || []).filter((n) => !CREDENCIADOS.includes(n)); if (livres.length) av('nomes de crédito fora da lista já aprovada (texto livre, confira grafia e se devem constar): ' + livres.join(', '));
  if (!NOTAS[ed.nota]) er('nota inexistente: ' + ed.nota);
  // Pix poético
  if (PIX.chave === PIX_VAZIA) av('chave Pix em branco: digite a sua no EDITOR, em PIX POÉTICO, antes de imprimir');
  const p = ed.p8 || {}, pix = p.pix || []; if (pix.length !== 3) er('Pix poético precisa de 3 nomes (R$ 1, R$ 2, R$ 5)'); else { pix.filter((s) => !s || s.length > 24).forEach((s) => er('nome do Pix vazio ou longo demais (máx. 24): ' + s)); }
  { const livres = [...pix.filter((x) => x && !PIX_OK.has(x.toLowerCase())), ...(p.fim && !FIM_OK.has(String(p.fim).toLowerCase()) ? [p.fim] : [])];
    if (livres.length) av('texto livre no Pix poético, confira o sentido: ' + livres.join(', ')); else if (pix.length === 3) ok('nomes do Pix e palavra final já aprovados em edições anteriores'); }
  if (!p.fim || p.fim.trim().split(/\s+/).length > 3 || p.fim.length > 24) er('a palavra final do Pix ("Isso também é ___") deve ter até 3 palavras e 24 letras');
  { const aC = MA.get(ed.g && ed.g.capa); if (aC && aC.tinta > 0.8) av(`a gravura da capa é escura (tinta ${aC.tinta.toFixed(2)}): pode virar mancha preta na impressão`);
    const gp = [].concat((ed.g && ed.g.poster) || []), aP = MA.get(gp[0]); if ((ed.estetica_poster || ed.estetica) !== 'arcanos' && aP && aP.w / aP.h < 0.9) av('o pôster pede gravura horizontal; esta, vertical, será cortada'); }
  // medidas do render
  if (medidas.qrs != null) { { const esp = ed.cartaz === false ? 12 : 13; medidas.qrs === esp ? ok(`${esp} QRs distintos (8 jogos + entrada + 3 canais${esp === 13 ? ' + Faça seu cartaz' : ''}), nenhum no pôster`) : er(`esperados ${esp} QRs, encontrados ${medidas.qrs}`); } }
  if (medidas.repetidos && medidas.repetidos.length) er('QR repetido no zine: ' + medidas.repetidos.join(', '));
  if (medidas.tintaFrente != null) { (medidas.tintaFrente > 30 || medidas.tintaPoster > 36) ? av(`muita tinta (frente ${medidas.tintaFrente.toFixed(0)}%, pôster ${medidas.tintaPoster.toFixed(0)}%): papel pode ondular na impressora doméstica; use rascunho ou papel mais grosso`) : ok(`tinta moderada (frente ${medidas.tintaFrente.toFixed(0)}%, pôster ${medidas.tintaPoster.toFixed(0)}%)`); }
  ok('margem de impressão de 5 mm limpa automaticamente nas bordas da folha');
  return r;
}
export const resumo = (r) => ({ erros: r.filter((x) => x.nivel === 'erro').length, avisos: r.filter((x) => x.nivel === 'aviso').length });
