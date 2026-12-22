// Obra do zine: o EP UNDERGROUND TIPO MAGMA (padrão) ou uma obra da coleção retroativa (disco ou coletânea).
// A troca grava a escolha neste aparelho e recarrega o app: bancos, capa, pôster e propostas passam a ser da obra escolhida.
import { EPISTOLAS } from './obras/epistolas.js';
import { ESPORULACAO } from './obras/esporulacao.js';
// séries novas (dez/2026)
import { CHOCA } from './obras/choca_dados.js';
import { INAUDIVEL } from './obras/inaudivel_dados.js';
export const OBRAS = [
  { id: 'utm', nome: 'Underground Tipo Magma', ano: 2026, tipo: 'EP' },
  { id: 'epistolas', nome: 'Epístolas Urbanas', ano: 2017, tipo: 'disco' },
  { id: 'esporulacao', nome: 'Esporulação', ano: '2013–2025', tipo: 'coletânea' },
  { id: 'choca', nome: 'Por aqui ninguém se choca', ano: '2017', tipo: 'coletânea' },
  { id: 'inaudivel', nome: 'Eu grito, mas tá inaudível', ano: '2015–2018', tipo: 'coletânea' },
];
const CHAVE = 'dobra-obra';
function lida() {
  try { const q = new URLSearchParams(location.search).get('obra') || (location.hash.match(/obra=([a-z]+)/) || [])[1]; if (q) return q; } catch (e) { /* sem endereço legível */ }
  try { return localStorage.getItem(CHAVE); } catch (e) { return null; }
}
const pedida = lida();
export const OBRA_ID = OBRAS.some((o) => o.id === pedida) ? pedida : 'utm';
const DADOS = { epistolas: EPISTOLAS, esporulacao: ESPORULACAO, choca: CHOCA, inaudivel: INAUDIVEL };
export const OBRA = DADOS[OBRA_ID] || null;
export function trocaObra(id) {
  try { localStorage.setItem(CHAVE, id); } catch (e) { /* sem armazenamento: vale o endereço */ }
  try { const u = new URL(location.href); u.searchParams.delete('obra'); u.hash = 'obra=' + id; location.replace(u.toString()); location.reload(); } catch (e) { location.reload(); }
}
